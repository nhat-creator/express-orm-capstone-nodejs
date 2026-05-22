import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { Public } from 'src/common/decorator/public.decorator';
import { User } from 'src/common/decorator/user.decorator';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  async create(@User() user: { id: number }, @Body() body: CreateCommentDto) {
    return this.commentsService.create(user.id, body);
  }

  @Get()
  @Public()
  async list(
    @Query('id') id?: string,
    @Query('imageId') imageId?: string,
  ) {
    if (imageId) return this.commentsService.getByImageId(+imageId);
    if (id) return this.commentsService.getById(+id);
    return [];
  }
}
