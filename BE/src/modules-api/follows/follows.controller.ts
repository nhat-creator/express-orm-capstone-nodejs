import { Controller, Post, Delete, Get, Param, ParseIntPipe } from '@nestjs/common';
import { FollowsService } from './follows.service';
import { User } from 'src/common/decorator/user.decorator';

@Controller('follows')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  //? Follow một người dùng
  @Post(':followingId')
  async follow(
    @Param('followingId', ParseIntPipe) followingId: number,
    @User() user: any,
  ) {
    return this.followsService.follow(user.id, followingId);
  }

  //? Hủy follow một người dùng
  @Delete(':followingId')
  async unfollow(
    @Param('followingId', ParseIntPipe) followingId: number,
    @User() user: any,
  ) {
    return this.followsService.unfollow(user.id, followingId);
  }

  //? Kiểm tra có đang follow người này không
  @Get('check/:followingId')
  async checkFollow(
    @Param('followingId', ParseIntPipe) followingId: number,
    @User() user: any,
  ) {
    return this.followsService.isFollowing(user.id, followingId);
  }
}
