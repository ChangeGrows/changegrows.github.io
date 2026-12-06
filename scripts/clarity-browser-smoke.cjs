const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  try {
    await page.goto("https://changegrowsinc.com/clarity/", { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.locator(".clarity-app").waitFor({ timeout: 20000 });
    await page.getByRole("heading", { name: "Overview", exact: true }).waitFor();
    console.log("PASS: Original Clarity dashboard rendered");

    const demo = page.getByRole("button", { name: "Try demo data" });
    if (await demo.isVisible()) {
      await demo.click();
      await page.getByText("Monthly performance (demo)").first().waitFor();
    }
    console.log("PASS: Demo dataset loaded");

    await page.locator(".side-nav .nav-item").filter({ hasText: /^Datasets$/ }).click();
    await page.getByRole("heading", { name: "Dataset library" }).waitFor();
    await page.getByRole("button", { name: /Save snapshot/i }).click();
    await page.getByText("Dataset snapshot saved to this browser.").waitFor();
    console.log("PASS: Dataset snapshot saved without requiring a cloud account");

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator(".clarity-app").waitFor();
    await page.locator(".side-nav .nav-item").filter({ hasText: /^Datasets$/ }).click();
    const snapshotRow = page.locator("tr").filter({ hasText: "Monthly performance (demo)" }).first();
    await snapshotRow.getByRole("button", { name: /Open/i }).click();
    await page.getByRole("heading", { name: "Overview", exact: true }).waitFor();
    console.log("PASS: Dataset snapshot survived reload and reopened");

    await page.locator(".side-nav .nav-item").filter({ hasText: /^Workspace & Projects$/ }).click();
    await page.getByPlaceholder("Give this project a name").fill("Clarity Browser Smoke Test");
    await page.getByRole("button", { name: /Save as project/i }).click();
    await page.getByText("Project saved in this browser.").waitFor();
    console.log("PASS: Project saved");

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator(".clarity-app").waitFor();
    await page.locator(".side-nav .nav-item").filter({ hasText: /^Workspace & Projects$/ }).click();
    await page.locator("tr").filter({ hasText: "Clarity Browser Smoke Test" }).getByRole("button", { name: "Open" }).click();
    await page.getByRole("heading", { name: "Overview", exact: true }).waitFor();
    console.log("PASS: Project survived reload and reopened");

    await page.goto("https://changegrowsinc.com/clarity/account/", { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.getByRole("heading", { name: "Welcome back" }).waitFor({ timeout: 20000 });
    await page.getByRole("button", { name: "Create an account" }).click();
    await page.getByRole("heading", { name: "Create an account" }).waitFor();
    console.log("PASS: Account registration view renders");
    await page.getByRole("button", { name: "Forgot password?" }).click();
    await page.getByRole("heading", { name: "Recover your password" }).waitFor();
    console.log("PASS: Password recovery view renders");
    assert.deepEqual(pageErrors, [], "Browser JS errors: " + pageErrors.join(" | "));
    console.log("PASS: No uncaught browser JavaScript errors");
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
