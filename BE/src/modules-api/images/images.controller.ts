import {
  Body,
  Controller,
  Get,
  Post,
  HttpCode,
  Param,
  Query,
  ParseIntPipe,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImagesService } from './images.service';
import { User } from 'src/common/decorator/user.decorator';
import { ProtectGuard } from 'src/common/guard/protect.guard';
import { Public } from 'src/common/decorator/public.decorator';
import { storage } from 'src/modules-system/multer/multer-config';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Get()
  @Public()
  async getImages(
    @Query('userId', new ParseIntPipe({ optional: true })) userId?: number,
    @Query('name') name?: string,
  ) {
    if (userId) return this.imagesService.getByUserId(userId); //? GET danh sách ảnh đã tạo theo userId
    if (name) return this.imagesService.searchByName(name); //? GET tìm kiếm danh sách ảnh theo tên
    return this.imagesService.getAll(); //? GET danh sách ảnh về
  }

  //? GET thông tin ảnh và người tạo ảnh bằng imageId
  @Get(':imageId')
  @Public()
  async getImageById(@Param('imageId', ParseIntPipe) imageId: number) {
    return this.imagesService.getByImageId(imageId);
  }

  //? Upload hình ảnh local
  @Post('upload-local')
  @HttpCode(201)
  @UseGuards(ProtectGuard)
  @UseInterceptors(FileInterceptor('image', { storage }))
  async uploadLocal(
    @UploadedFile() file: Express.Multer.File,
    @User() user: any,
    @Body('title') title?: string,
    @Body('description') description?: string,
  ) {
    const result = await this.imagesService.saveLocalImage(file, user.id, title, description);
    return result;
  }

  //? Xóa ảnh theo imageId (chỉ chủ ảnh mới được xóa) - soft delete
  @Delete(':imageId')
  @UseGuards(ProtectGuard)
  async delete(
    @Param('imageId', ParseIntPipe) imageId: number,
    @User() user: any,
  ) {
    return this.imagesService.deleteByImageId(imageId, user.id);
  }
}