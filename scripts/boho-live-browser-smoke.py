"""Validate the real Boho experience on the official ChangeGrows domain."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "https://changegrowsinc.com/boho/"
REPORT = Path("boho-browser-report")
REPORT.mkdir(exist_ok=True)
errors = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="chrome", headless=True, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1)
    page.on("pageerror", lambda error: errors.append(str(error)))
    response = page.goto(URL, wait_until="domcontentloaded", timeout=45000)
    assert response is not None and response.status == 200, "Official Boho page must respond successfully"
    page.get_by_role("button", name="Send message to Boho").wait_for(timeout=45000)
    assert page.url.startswith(URL), "Opening Boho must preserve ChangeGrowsInc.com/boho"
    assert page.locator('input[type="email"]').count() == 0, "New visitors must see the chat, not a sign-in wall"
    assert page.locator(".boho-sloth").count() > 0, "Original animated Boho mascot is required"
    assert page.get_by_role("button", name="Explain a difficult concept").count() > 0, "Guest examples should be discoverable"
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "Mobile layout overflows"
    page.screenshot(path=str(REPORT / "01-guest-welcome.png"), full_page=True)
    print("PASS: Real Boho and animated guest welcome load on official domain without redirect")

    page.get_by_role("button", name="Sign in", exact=True).first.click()
    page.locator('input[type="email"]').wait_for(timeout=15000)
    assert page.url.startswith(URL), "Sign in should remain on official ChangeGrows URL"
    page.get_by_role("button", name="Back to Boho").click()
    page.get_by_role("button", name="Send message to Boho").wait_for(timeout=15000)
    assert page.locator('input[type="email"]').count() == 0, "Sign in must be optional"
    print("PASS: Account sign-in is optional and dismissible")

    if errors:
        raise AssertionError("Client runtime errors: " + " | ".join(errors))
    browser.close()
