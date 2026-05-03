import { test, expect } from "@playwright/test";

test.describe("MediTrack AI - Auth Flow", () => {
  test("landing page loads correctly", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/MediTrack AI/);
    await expect(page.getByText("Your health,")).toBeVisible();
    await expect(page.getByRole("link", { name: "Get started free" })).toBeVisible();
  });

  test("redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("login page renders correctly", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByPlaceholder("you@example.com")).toBeVisible();
    await expect(page.getByPlaceholder("••••••••")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  });

  test("register page renders correctly", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByPlaceholder("Dr. Jane Smith")).toBeVisible();
    await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();
  });

  test("shows error for invalid credentials", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[placeholder="you@example.com"]', "invalid@test.com");
    await page.fill('[placeholder="••••••••"]', "wrongpassword");
    await page.click('button[type="submit"]');
    await expect(page.getByText(/Invalid email or password/i)).toBeVisible({ timeout: 5000 });
  });

  test("register link navigates correctly", async ({ page }) => {
    await page.goto("/login");
    await page.click("text=Create one free");
    await expect(page).toHaveURL(/\/register/);
  });
});

test.describe("MediTrack AI - Navigation", () => {
  test("footer has required links", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(footer.getByText("GitHub")).toBeVisible();
    await expect(footer.getByText("LinkedIn")).toBeVisible();
  });
});
