import { Injectable, Logger } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { EntitlementsService } from './entitlements.service';
import { StripeWebhookEventDto } from '@ai-stock-exchange/contracts';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger('PaymentsService');

  constructor(
    private stripeService: StripeService,
    private entitlementsService: EntitlementsService,
  ) {}

  async handleWebhookEvent(event: StripeWebhookEventDto): Promise<void> {
    this.logger.log(`Processing Stripe webhook event: ${event.type}`);

    switch (event.type) {
      case 'customer.subscription.created':
        await this.handleSubscriptionCreated(event);
        break;
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event);
        break;
      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event);
        break;
      case 'invoice.payment_succeeded':
        await this.handlePaymentSucceeded(event);
        break;
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event);
        break;
      default:
        this.logger.log(`Unhandled webhook event type: ${event.type}`);
    }
  }

  private async handleSubscriptionCreated(event: StripeWebhookEventDto): Promise<void> {
    const subscription = event.data.object as any;
    const customerId = subscription.customer;
    
    // In a real implementation, you'd need to map customer ID to user ID
    // For now, we'll use a placeholder
    this.logger.log(`Subscription created for customer: ${customerId}`);
    
    // Determine plan based on subscription
    const plan = this.mapSubscriptionToPlan(subscription);
    // const userId = await this.getUserIdByCustomerId(customerId);
    // await this.entitlementsService.updateEntitlement(userId, plan, true);
  }

  private async handleSubscriptionUpdated(event: StripeWebhookEventDto): Promise<void> {
    const subscription = event.data.object as any;
    const customerId = subscription.customer;
    
    this.logger.log(`Subscription updated for customer: ${customerId}`);
    
    const plan = this.mapSubscriptionToPlan(subscription);
    const active = subscription.status === 'active';
    // const userId = await this.getUserIdByCustomerId(customerId);
    // await this.entitlementsService.updateEntitlement(userId, plan, active);
  }

  private async handleSubscriptionDeleted(event: StripeWebhookEventDto): Promise<void> {
    const subscription = event.data.object as any;
    const customerId = subscription.customer;
    
    this.logger.log(`Subscription deleted for customer: ${customerId}`);
    
    // const userId = await this.getUserIdByCustomerId(customerId);
    // await this.entitlementsService.updateEntitlement(userId, 'free', true);
  }

  private async handlePaymentSucceeded(event: StripeWebhookEventDto): Promise<void> {
    const invoice = event.data.object as any;
    this.logger.log(`Payment succeeded for invoice: ${invoice.id}`);
  }

  private async handlePaymentFailed(event: StripeWebhookEventDto): Promise<void> {
    const invoice = event.data.object as any;
    this.logger.log(`Payment failed for invoice: ${invoice.id}`);
  }

  private mapSubscriptionToPlan(subscription: any): string {
    // Map Stripe subscription to internal plan
    const priceId = subscription.items?.data?.[0]?.price?.id;
    
    // This would typically come from configuration
    if (priceId?.includes('pro')) return 'pro';
    if (priceId?.includes('enterprise')) return 'enterprise';
    
    return 'free';
  }
}
