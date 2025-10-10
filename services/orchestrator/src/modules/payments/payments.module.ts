import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { StripeService } from './stripe.service';
import { EntitlementsService } from './entitlements.service';
import { NatsClient } from '../../infra/nats.client';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, StripeService, EntitlementsService, NatsClient],
  exports: [PaymentsService, EntitlementsService],
})
export class PaymentsModule {}
