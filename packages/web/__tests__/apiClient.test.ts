import { apiRequest, ApiError } from "../src/lib/apiClient";

describe("apiClient", () => {
  afterEach(() => {
    (global.fetch as any) = undefined;
    jest.restoreAllMocks();
  });

  it("normalizes error payloads", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ ok: false, error: { code: "VALIDATION_FAILED", message: "Invalid" } })
    });

    await expect(apiRequest("/test")).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_FAILED",
      message: "Invalid"
    } satisfies Partial<ApiError>);
  });

  it("parses success json", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, data: 123 })
    });

    const res = await apiRequest<{ ok: boolean; data: number }>("/ok");
    expect(res).toEqual({ ok: true, data: 123 });
  });
});

