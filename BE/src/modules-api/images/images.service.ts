import { ForbiddenException, Injectable, NotFoundException, UseGuards } from '@nestjs/common';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { PORT } from 'src/common/constant/app.constant';
import { ProtectGuard } from 'src/common/guard/protect.guard';
import { unlink } from 'fs/promises';
import { join } from 'path';

@Injectable()
@UseGuards(ProtectGuard)
export class ImagesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll() {
    return this.prisma.images.findMany({
      where: { isDeleted: false },
      orderBy: { createdAt: 'desc' },
      include: {
        Users: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
      },
    });
  }

  async getByUserId(userId: number) {
    const result = await this.prisma.images.findMany({
      where: { userId, isDeleted: false },
      orderBy: { createdAt: 'desc' },
      include: {
        Users: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
      },
    });
    return result;
  }

  async searchByName(name: string) {
    return this.prisma.images.findMany({
      where: {
        imageName: { contains: name },
        isDeleted: false,
      },
      include: {
        Users: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
      },
    });
  }

  async getByImageId(imageId: number){
    const result = await this.prisma.images.findFirst({
      where: { id: imageId },
      include: {
        Users: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
      },
    })
    if(!result){
      throw new NotFoundException("ID ảnh không tồn tại!");
    }
    return result;
  }

  async deleteByImageId(imageId: number, userId: number) {
    const image = await this.prisma.images.findFirst({
      where: { id: imageId, isDeleted: false },
    });
    if (!image) {
      throw new NotFoundException('ID ảnh không tồn tại!');
    }
    if (image.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền xóa ảnh này!');
    }
    await this.prisma.savedImages.deleteMany({ where: { imageId } });

    await this.prisma.comments.deleteMany({ where: { imageId } });
    
    await this.prisma.images.deleteMany({where: {id: imageId}});

    const filename = image.url?.split('/').pop();
    if (filename) {
      const filePath = join(process.cwd(), 'public', 'images', filename);
      await unlink(filePath).catch(() => null);
    }

    return { message: 'Xóa ảnh thành công', imageId };
  }

  async saveLocalImage(file: Express.Multer.File, userId: number, title?: string, description?: string) {
    if (!file || !file.path) {
      throw new NotFoundException('File không hợp lệ');
    }

    const baseUrl = `http://localhost:${PORT}`;
    const url = `${baseUrl}/images/${file.filename}`;

    await this.prisma.images.create({
      data: {
        url,
        imageName: file.originalname,
        title: title?.trim() || null,
        userId,
        description: description?.trim() || null,
      },
    });

    return { url, filename: file.filename, imageName: title?.trim() || file.originalname };
  }
}
