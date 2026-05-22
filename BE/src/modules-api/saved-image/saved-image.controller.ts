import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { SavedImageService } from './saved-image.service';
import { User } from 'src/common/decorator/user.decorator';

@Controller('saved-image')
export class SavedImageController {
  constructor(private readonly savedImageService: SavedImageService) {}

  @Post()
  save(@User() user: { id: number }, @Body('imageId') imageId: number) {
    return this.savedImageService.toggleSave(user.id, +imageId);
  }

  @Get()
  getAll(@User() user: { id: number }) {
    return this.savedImageService.getAll(user.id);
  }

  @Get('check')
  checkSaved(@User() user: { id: number }, @Query('imageId') imageId: string) {
    return this.savedImageService.checkSaved(user.id, +imageId);
  }
}
