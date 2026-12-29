import { test, expect } from "@playwright/test";

test.describe("DevGig Core Flows", () => {
  test("home directory renders coders and filters by availability", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Ship faster with engineers who prove it in code.")).toBeVisible();
    await expect(page.getByText("Amina Kamau")).toBeVisible();

    await page.getByPlaceholder("Search skill, project, or coder...").fill("Rust");
    await expect(page.getByText("Amina Kamau")).toBeVisible();
    await expect(page.getByText("Elena Rossi")).toHaveCount(0);
  });

  test("coder profile displays skills, projects, and hire form", async ({ page }) => {
    await page.goto("/coders/amina-k");
    await expect(page.getByRole("heading", { name: "Amina Kamau" })).toBeVisible();
    await expect(page.getByText("PayFlow Ledger")).toBeVisible();
    await expect(page.getByRole("button", { name: "Send Gig Proposal" })).toBeVisible();
  });

  test("coder can sign in and access studio dashboard", async ({ page }) => {
    await page.goto("/auth");
    await page.getByPlaceholder("Email").fill("amina@devgig.io");
    await page.getByPlaceholder("Password").fill("password123");
    await page.getByRole("button", { name: "Sign In" }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: "Coder Studio" })).toBeVisible();
  });
});