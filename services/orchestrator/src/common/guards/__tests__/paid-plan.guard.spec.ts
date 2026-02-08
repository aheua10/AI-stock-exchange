import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PaidPlanGuard } from '../paid-plan.guard';

const entitlementsService = {
  checkEntitlement: jest.fn()
};

const mockContext = (user?: any): ExecutionContext =>
  ({
    switchToHttp: () => ({
      getRequest: () => ({ user })
    })
  } as any);

describe('PaidPlanGuard', () => {
  let guard: PaidPlanGuard;

  beforeEach(() => {
    jest.clearAllMocks();
    guard = new PaidPlanGuard(entitlementsService as any);
  });

  it('throws if no user present', async () => {
    await expect(guard.canActivate(mockContext(undefined))).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('allows when entitlement check passes', async () => {
    entitlementsService.checkEntitlement.mockResolvedValue(true);
    await expect(guard.canActivate(mockContext({ sub: 'u1' }))).resolves.toBe(true);
    expect(entitlementsService.checkEntitlement).toHaveBeenCalledWith('u1', 'pro');
  });

  it('denies when entitlement check fails', async () => {
    entitlementsService.checkEntitlement.mockResolvedValue(false);
    await expect(guard.canActivate(mockContext({ sub: 'u2' }))).rejects.toBeInstanceOf(ForbiddenException);
  });
});

