export interface PaymentEvent {
  userId: string;
  eventType: 'subscription.created' | 'subscription.updated' | 'subscription.deleted';
  plan: string;
  active: boolean;
  timestamp: Date;
}

export interface EntitlementUpdatedEvent {
  userId: string;
  plan: string;
  active: boolean;
  timestamp: Date;
}
