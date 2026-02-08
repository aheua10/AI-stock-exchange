import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { StripeService } from './stripe.service';
import { EntitlementsService } from './entitlements.service';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, StripeService, EntitlementsService],
  exports: [PaymentsService, EntitlementsService],
})
export class PaymentsModule {}
