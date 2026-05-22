import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateCommentDto) {
    return this.prisma.comments.create({
      data: {
        userId,
        imageId: dto.imageId,
        content: dto.content,
      },
    });
  }

  async getByImageId(imageId: number) {
    return this.prisma.comments.findMany({
      where: { imageId, isDeleted: false },
      orderBy: { createdAt: 'desc' },
      include: {
        Users: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
      },
    });
  }

  async getById(id: number) {
    const comment = await this.prisma.comments.findFirst({
      where: { id, isDeleted: false },
      include: {
        Users: {
          select: { id: true, fullName: true, email: true, avatar: true },
        },
        Images: {
          select: { id: true, imageName: true, url: true },
        },
      },
    });
    if (!comment) {
      throw new NotFoundException('ID bình luận không tồn tại!');
    }
    return comment;
  }
}
