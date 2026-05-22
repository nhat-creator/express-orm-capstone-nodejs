import { Module } from '@nestjs/common';
import { ImagesService } from './images.service';
import { ImagesController } from './images.controller';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { TokenModule } from 'src/modules-system/token/token.module';
import { ProtectGuard } from 'src/common/guard/protect.guard';

@Module({
  imports: [TokenModule],
  controllers: [ImagesController],
  providers: [ImagesService, PrismaService, ProtectGuard],
})
export class ImagesModule {}
