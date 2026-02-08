import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { TerminusModule } from '@nestjs/terminus';

// Infrastructure
import { PrismaModule } from './infra/prisma/prisma.module';
import { NatsModule } from './infra/nats.module';
import { RedisModule } from './infra/redis.module';

// Feature modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { StrategiesModule } from './modules/strategies/strategies.module';
import { OrdersModule } from './modules/orders/orders.module';
import { MarketDataModule } from './modules/marketdata/marketdata.module';

// Common layer
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { ThrottleGuard } from './common/guards/throttle.guard';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

// Controllers
import { AppController } from './app.controller';

// Utils
import { loadEnv, initializeTracing } from '@ai-stock-exchange/utils';

// Initialize tracing (disabled for now)
// const env = loadEnv();
// if (env.OTEL_EXPORTER_OTLP_ENDPOINT) {
//   initializeTracing(env.OTEL_SERVICE_NAME, env.OTEL_EXPORTER_OTLP_ENDPOINT);
// }

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [loadEnv],
    }),
    TerminusModule,
    PrismaModule,
    NatsModule,
    RedisModule,
    AuthModule,
    UsersModule,
    PaymentsModule,
    StrategiesModule,
    OrdersModule,
    MarketDataModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottleGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule {}
