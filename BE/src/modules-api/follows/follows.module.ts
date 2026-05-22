import { Module } from '@nestjs/common';
import { FollowsService } from './follows.service';
import { FollowsController } from './follows.controller';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { TokenModule } from 'src/modules-system/token/token.module';
import { ProtectGuard } from 'src/common/guard/protect.guard';

@Module({
  imports: [TokenModule],
  controllers: [FollowsController],
  providers: [FollowsService, PrismaService, ProtectGuard],
})
export class FollowsModule {}
