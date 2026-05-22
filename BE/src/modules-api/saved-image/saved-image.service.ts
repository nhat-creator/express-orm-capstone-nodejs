import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';

@Injectable()
export class SavedImageService {
  constructor(private readonly prisma: PrismaService) {}

  async toggleSave(userId: number, imageId: number) {
    const existing = await this.prisma.savedImages.findFirst({
      where: { userId, imageId, isDeleted: false },
    });

    if (existing) {
      await this.prisma.savedImages.update({
        where: { id: existing.id },
        data: { isDeleted: true, deletedAt: new Date(), deletedBy: userId },
      });
      return { saved: false };
    }

    await this.prisma.savedImages.create({
      data: { userId, imageId },
    });
    return { saved: true };
  }

  async getAll(userId: number) {
    const rows = await this.prisma.savedImages.findMany({
      where: { userId, isDeleted: false },
      include: {
        Images: {
          include: {
            Users: { select: { id: true, fullName: true, email: true, avatar: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(r => r.Images).filter(Boolean);
  }

  async checkSaved(userId: number, imageId: number) {
    const saved = await this.prisma.savedImages.findFirst({
      where: { userId, imageId, isDeleted: false },
    });
    return { isSaved: !!saved };
  }
}
