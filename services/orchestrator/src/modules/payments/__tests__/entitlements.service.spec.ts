import { EntitlementsService } from '../entitlements.service';

const prismaMock = {
  entitlement: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    upsert: jest.fn()
  }
};

const natsMock = {
  emit: jest.fn()
};

describe('EntitlementsService', () => {
  let service: EntitlementsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new EntitlementsService(prismaMock as any, natsMock as any);
  });

  it('allows free actions when no entitlement required', async () => {
    prismaMock.entitlement.findFirst.mockResolvedValue(null);
    await expect(service.checkEntitlement('user-1', 'free')).resolves.toBe(true);
  });

  it('denies when plan below requirement', async () => {
    prismaMock.entitlement.findFirst.mockResolvedValue({ plan: 'free', active: true });
    await expect(service.checkEntitlement('user-2', 'pro')).resolves.toBe(false);
  });

  it('publishes event on update', async () => {
    prismaMock.entitlement.upsert.mockResolvedValue({});
    await service.updateEntitlement('user-3', 'pro', true);
    expect(prismaMock.entitlement.upsert).toHaveBeenCalled();
    expect(natsMock.emit).toHaveBeenCalledWith(
      'entitlement.updated',
      expect.objectContaining({ userId: 'user-3', plan: 'pro', active: true })
    );
  });
});

