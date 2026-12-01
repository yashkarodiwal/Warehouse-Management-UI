
import { test, expect } from "@playwright/test";

const adminUsername = process.env.EVAL_ADMIN_USERNAME || "demo_admin";
const adminPassword = process.env.EVAL_ADMIN_PASSWORD || "";

const auditorUsername = process.env.EVAL_AUDITOR_USERNAME || "demo_auditor";
const auditorPassword = process.env.EVAL_AUDITOR_PASSWORD || "";

const technicianUsername =
    process.env.EVAL_TECHNICIAN_USERNAME || "demo_technician";
const technicianPassword = process.env.EVAL_TECHNICIAN_PASSWORD || "";

test("Admin can log in and access warehouse and dashboard", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel(/username/i).fill(adminUsername);
    await page.getByLabel(/password/i).fill(adminPassword);
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/warehouse/);
    await expect(page.getByText(/warehouse management system/i)).toBeVisible();

    await page.getByRole("link", { name: /dashboard/i }).click();
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.getByText(/auditor dashboard/i)).toBeVisible();
});

test("Auditor can access dashboard but not warehouse", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel(/username/i).fill(auditorUsername);
    await page.getByLabel(/password/i).fill(auditorPassword);
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/dashboard/);

    await page.goto("/warehouse");
    await expect(page).toHaveURL(/dashboard/);
});

test("Technician can access warehouse but not dashboard", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel(/username/i).fill(technicianUsername);
    await page.getByLabel(/password/i).fill(technicianPassword);
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/warehouse/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/warehouse/);
});