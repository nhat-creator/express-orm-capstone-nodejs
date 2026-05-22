import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';

@Injectable()
export class FollowsService {
  constructor(private readonly prisma: PrismaService) {}

  async follow(followerId: number, followingId: number) {
    if (followerId === followingId) {
      throw new BadRequestException('Bạn không thể tự follow bản thân!');
    }

    const targetUser = await this.prisma.users.findFirst({
      where: { id: followingId, isDeleted: false },
    });
    if (!targetUser) {
      throw new NotFoundException('Người dùng không tồn tại!');
    }

    const existing = await this.prisma.follows.findFirst({
      where: { followerId, followingId, isDeleted: false },
    });
    if (existing) {
      throw new BadRequestException('Bạn đã follow người này rồi!');
    }

    await this.prisma.follows.create({
      data: { followerId, followingId },
    });

    return { message: 'Follow thành công', followingId };
  }

  async unfollow(followerId: number, followingId: number) {
    const record = await this.prisma.follows.findFirst({
      where: { followerId, followingId, isDeleted: false },
    });
    if (!record) {
      throw new NotFoundException('Bạn chưa follow người này!');
    }

    await this.prisma.follows.deleteMany({
      where: { followerId, followingId },
    });

    return { message: 'Hủy follow thành công', followingId };
  }

  async isFollowing(followerId: number, followingId: number) {
    const record = await this.prisma.follows.findFirst({
      where: { followerId, followingId, isDeleted: false },
    });
    return { isFollowing: !!record, followingId };
  }
}
