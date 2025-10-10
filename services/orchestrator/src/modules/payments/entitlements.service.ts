import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../infra/prisma/prisma.service';
import { NatsClient } from '../../infra/nats.client';
import { EntitlementUpdatedEvent } from '@ai-stock-exchange/contracts';

@Injectable()
export class EntitlementsService {
  private readonly logger = new Logger('EntitlementsService');

  constructor(
    private prisma: PrismaService,
    private natsClient: NatsClient,
  ) {}

  async checkEntitlement(userId: string, requiredPlan: string = 'free'): Promise<boolean> {
    const entitlement = await this.prisma.entitlement.findFirst({
      where: {
        userId,
        active: true,
      },
    });

    if (!entitlement) {
      return requiredPlan === 'free';
    }

    const planHierarchy = { free: 0, pro: 1, enterprise: 2 };
    const userPlanLevel = planHierarchy[entitlement.plan] || 0;
    const requiredPlanLevel = planHierarchy[requiredPlan] || 0;

    return userPlanLevel >= requiredPlanLevel;
  }

  async updateEntitlement(
    userId: string,
    plan: string,
    active: boolean,
  ): Promise<void> {
    await this.prisma.entitlement.upsert({
      where: {
        userId_plan: {
          userId,
          plan,
        },
      },
      update: {
        active,
        updatedAt: new Date(),
      },
      create: {
        userId,
        plan,
        active,
      },
    });

    // Publish entitlement update event
    const event: EntitlementUpdatedEvent = {
      userId,
      plan,
      active,
      timestamp: new Date(),
    };

    await this.natsClient.emit('entitlement.updated', event);
    this.logger.log(`Entitlement updated for user ${userId}: ${plan} (active: ${active})`);
  }

  async getUserEntitlements(userId: string) {
    return this.prisma.entitlement.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getActiveEntitlement(userId: string) {
    return this.prisma.entitlement.findFirst({
      where: {
        userId,
        active: true,
      },
    });
  }
}
