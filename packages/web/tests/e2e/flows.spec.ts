import { expect, test } from "@playwright/test";

test.describe("trader surface flows", () => {
  test("orders page shows plan upgrade messaging for non-pro", async ({ page }) => {
    await page.goto("/app/orders");
    await expect(page.getByText(/Requires pro plan/i)).toBeVisible();
  });

  test("strategies page renders actions and table", async ({ page }) => {
    await page.goto("/app/strategies");
    await expect(page.getByText("Strategies")).toBeVisible();
    await expect(page.getByRole("button", { name: /New strategy/i })).toBeVisible();
    await expect(page.getByText(/Mean Reversion/)).toBeVisible();
  });

  test("market page shows watchlist and chart placeholders", async ({ page }) => {
    await page.goto("/app/market");
    await expect(page.getByText(/Watchlist/i)).toBeVisible();
    await expect(page.getByText(/Candles/)).toBeVisible();
  });
});


