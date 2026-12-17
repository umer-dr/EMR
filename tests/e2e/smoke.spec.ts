import { test, expect } from "@playwright/test";

test("homepage renders hero and navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Intersection of Medicine and Technology",
  );
  await expect(page.getByRole("link", { name: "Explore My Work" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start a Project" }).first()).toBeVisible();
});

test("services and portfolio pages load", async ({ page }) => {
  await page.goto("/services");
  await expect(page.getByRole("heading", { name: /Capabilities/i })).toBeVisible();
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { name: /Selected work/i })).toBeVisible();
});

test("login page is available", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});
