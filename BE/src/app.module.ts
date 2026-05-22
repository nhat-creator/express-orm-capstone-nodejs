import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules-api/auth/auth.module';
import { ImagesModule } from './modules-api/images/images.module';
import { CommentsModule } from './modules-api/comments/comments.module';
import {PrismaModule} from "./modules-system/prisma/prisma.module";
import { TokenModule } from './modules-system/token/token.module';
import { SavedImageModule } from './modules-api/saved-image/saved-image.module';
import { ProtectGuard } from './common/guard/protect.guard';
import { FollowsModule } from './modules-api/follows/follows.module';

@Module({
  imports: [AuthModule, ImagesModule, CommentsModule, PrismaModule, TokenModule, SavedImageModule, FollowsModule],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ProtectGuard,
    },
  ],
})
export class AppModule {}
