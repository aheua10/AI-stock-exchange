import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { BrokerAdapter } from './broker/broker.adapter';
import { AlpacaAdapter } from './broker/alpaca.adapter';
import { loadEnv } from '@ai-stock-exchange/utils';

export const BROKER_ADAPTER_TOKEN = 'BrokerAdapter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [loadEnv],
    }),
  ],
  controllers: [OrdersController],
  providers: [
    {
      provide: BROKER_ADAPTER_TOKEN,
      useFactory: (configService: ConfigService) => {
        return new AlpacaAdapter(configService);
      },
      inject: [ConfigService],
    },
    OrdersService,
  ],
})
export class AppModule {}

