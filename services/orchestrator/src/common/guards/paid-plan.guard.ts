import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { EntitlementsService } from '../../modules/payments/entitlements.service';

@Injectable()
export class PaidPlanGuard implements CanActivate {
  constructor(private entitlementsService: EntitlementsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Check if user has required plan (default to 'pro' for paid features)
    const hasAccess = await this.entitlementsService.checkEntitlement(user.sub, 'pro');
    
    if (!hasAccess) {
      throw new ForbiddenException('Paid plan required');
    }

    return true;
  }
}
