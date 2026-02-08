import { expect, test } from "@playwright/test";

test.describe("navigation", () => {
  test("trader home renders", async ({ page }) => {
    await page.goto("/app/home");
    await expect(page.getByText("Trader Home")).toBeVisible();
  });

  test("admin area shows guard for non-admin", async ({ page }) => {
    await page.goto("/admin/overview");
    await expect(page.getByText(/do not have permission/i)).toBeVisible();
  });

  test("orders ticket shows form controls", async ({ page }) => {
    await page.goto("/app/orders");
    await expect(page.getByText("Order ticket")).toBeVisible();
    await expect(page.getByText(/Idempotency key/i)).toBeVisible();
  });
});

