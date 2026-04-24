import { test, expect } from "@playwright/test";

test.describe("Authentication Flow", () => {
  test("should navigate to login page", async ({ page }) => {
    await page.goto("/en/auth/login");
    await expect(page).toHaveTitle(/FleetCopilots/);
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
  });

  test("should show validation errors on empty submit", async ({ page }) => {
    await page.goto("/en/auth/login");
    await page.getByRole("button", { name: /sign in/i }).click();

    // Check for validation errors
    const errors = page.locator("text=/required|invalid/i");
    await expect(errors).toHaveCount(2); // email and password errors
  });

  test("should switch language", async ({ page }) => {
    await page.goto("/en/auth/login");

    // Click language switcher
    await page.getByRole("button", { name: /language/i }).click();
    await page.getByRole("menuitem", { name: /deutsch/i }).click();

    // Check URL changed to German
    await expect(page).toHaveURL(/\/de\//);
  });
});
