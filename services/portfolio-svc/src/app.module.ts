import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './infra/prisma/prisma.module';
import { PortfolioController } from './portfolio.controller';
import { PortfolioService } from './portfolio.service';
import { loadEnv } from '@ai-stock-exchange/utils';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [loadEnv],
    }),
    PrismaModule,
  ],
  controllers: [PortfolioController],
  providers: [PortfolioService],
})
export class AppModule {}

