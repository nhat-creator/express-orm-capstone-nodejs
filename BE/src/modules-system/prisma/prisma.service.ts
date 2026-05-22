import { Injectable } from '@nestjs/common';
import { PrismaClient } from './generated/prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { DATABASE_URL } from 'src/common/constant/app.constant';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    const url = new URL(DATABASE_URL as string);
    //console.log(url);
    const adapter = new PrismaMariaDb({
      user: url.username,
      password: url.password,
      host: url.hostname,
      port: Number(url.port),
      database: url.pathname.substring(1),
      allowPublicKeyRetrieval: true,
    } as any);
    super({ adapter });
  }

  async onModuleInit() {
    try {
      await this.$queryRaw`SELECT 1+1 AS result`; // SELECT 1 + 1 AS RESULT
      console.log('[PRISMA] Connection has been established successfully!');
    } catch (error) {
      console.log('[PRISMA] Unable to connect to the database!');
    }
  }
}
