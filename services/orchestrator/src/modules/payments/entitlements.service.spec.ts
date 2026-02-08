import { EntitlementsService } from "./entitlements.service";

const mockPrisma = {
  entitlement: {
    findFirst: jest.fn(),
    upsert: jest.fn()
  }
};

const mockNats = {
  emit: jest.fn()
};

describe("EntitlementsService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("allows free when no entitlement exists", async () => {
    mockPrisma.entitlement.findFirst.mockResolvedValue(null);
    const svc = new EntitlementsService(mockPrisma as any, mockNats as any);

    const result = await svc.checkEntitlement("user-1", "free");
    expect(result).toBe(true);
  });

  it("denies pro when user is free", async () => {
    mockPrisma.entitlement.findFirst.mockResolvedValue({ plan: "free", active: true });
    const svc = new EntitlementsService(mockPrisma as any, mockNats as any);

    const result = await svc.checkEntitlement("user-1", "pro");
    expect(result).toBe(false);
  });

  it("publishes event on updateEntitlement", async () => {
    mockPrisma.entitlement.upsert.mockResolvedValue({});
    const svc = new EntitlementsService(mockPrisma as any, mockNats as any);

    await svc.updateEntitlement("user-1", "pro", true);

    expect(mockPrisma.entitlement.upsert).toHaveBeenCalled();
    expect(mockNats.emit).toHaveBeenCalledWith(
      "entitlement.updated",
      expect.objectContaining({ userId: "user-1", plan: "pro", active: true })
    );
  });
});

