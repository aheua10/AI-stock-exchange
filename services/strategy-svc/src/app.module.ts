import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './infra/prisma/prisma.module';
import { StrategiesController } from './strategies.controller';
import { StrategiesService } from './strategies.service';
import { loadEnv } from '@ai-stock-exchange/utils';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [loadEnv],
    }),
    PrismaModule,
  ],
  controllers: [StrategiesController],
  providers: [StrategiesService],
})
export class AppModule {}

