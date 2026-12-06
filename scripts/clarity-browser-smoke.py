"""End-to-end browser smoke test of the published public Clarity app.

Uses demo data only. Does not create or charge a real customer account.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = "https://changegrowsinc.com/clarity/"
ARTIFACTS = Path("clarity-browser-report")
ARTIFACTS.mkdir(exist_ok=True)
errors = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="chrome", headless=True, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1365, "height": 900}, device_scale_factor=1)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(BASE, wait_until="domcontentloaded", timeout=35000)
    page.get_by_role("heading", name="Overview", exact=True).wait_for(timeout=25000)
    page.screenshot(path=str(ARTIFACTS / "01-overview.png"))
    print("PASS: Clarity main workspace renders on the actual domain")

    demo = page.get_by_role("button", name="Try demo data")
    demo.click(timeout=10000)
    page.get_by_role("button", name="Datasets", exact=True).click()
    page.get_by_role("heading", name="Datasets", exact=True).wait_for(timeout=10000)
    page.get_by_placeholder("Name this saved dataset").fill("CI sample snapshot")
    page.get_by_role("button", name="Save snapshot").click()
    page.get_by_text("CI sample snapshot").first.wait_for(timeout=10000)
    print("PASS: Demo dataset and local dataset snapshot save")
    page.reload(wait_until="domcontentloaded")
    page.get_by_role("heading", name="Overview", exact=True).wait_for(timeout=25000)
    page.get_by_role("button", name="Datasets", exact=True).click()
    print("CHECK: storage keys", page.evaluate("Object.keys(localStorage).filter(k => k.includes(String.fromCharCode(99,108,97,114,105,116,121)))"))
    print("CHECK: dataset rows after reload", page.locator("tr").all_text_contents())
    print("CHECK: visible headings", page.locator("h1").all_text_contents())
    page.locator("tr", has_text="CI sample snapshot").get_by_role("button", name="Open").click()
    page.get_by_role("heading", name="Overview", exact=True).wait_for(timeout=10000)
    print("PASS: Dataset snapshot persists after page reload and can reopen")
    page.screenshot(path=str(ARTIFACTS / "02-saved-dataset.png"))

    page.get_by_role("button", name="Workspace & Projects", exact=True).click()
    page.get_by_role("heading", name="Workspace & Projects", exact=True, level=1).wait_for(timeout=10000)
    page.get_by_placeholder("Give this project a name").fill("CI project")
    page.get_by_role("button", name="Save as project").click()
    page.get_by_text("CI project").first.wait_for(timeout=10000)
    print("PASS: Project can be saved to guest browser storage")
    page.reload(wait_until="domcontentloaded")
    page.get_by_role("heading", name="Overview", exact=True).wait_for(timeout=25000)
    page.get_by_role("button", name="Workspace & Projects", exact=True).click()
    page.locator("tr", has_text="CI project").get_by_role("button", name="Open").click()
    page.get_by_role("heading", name="Overview", exact=True).wait_for(timeout=10000)
    print("PASS: Project persists after reload and reopens")
    page.get_by_role("button", name="Data Intelligence", exact=False).click()
    page.get_by_role("dialog").wait_for(timeout=10000)
    page.get_by_role("heading", name="Data Intelligence", exact=True).wait_for(timeout=10000)
    print("PASS: Signed-out Premium engine is gated")
    page.get_by_role("button", name="Keep exploring free").click()
    page.get_by_role("button", name="Reports", exact=True).click()
    with page.expect_download(timeout=10000) as generated:
        page.get_by_role("button", name="Download full text report").click()
    report = generated.value
    assert report.suggested_filename, "Report export has no filename"
    print("PASS: Clarity report downloads from real public website")
    page.screenshot(path=str(ARTIFACTS / "03-saved-project.png"))

    account = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1)
    account.on("pageerror", lambda error: errors.append(str(error)))
    account.goto(BASE + "account/", wait_until="domcontentloaded", timeout=35000)
    account.get_by_role("heading", name="Welcome back").wait_for(timeout=25000)
    account.get_by_role("button", name="Create an account").click()
    account.get_by_role("heading", name="Create an account").wait_for(timeout=10000)
    account.get_by_role("button", name="Forgot password?").click()
    account.get_by_role("heading", name="Recover your password").wait_for(timeout=10000)
    account.screenshot(path=str(ARTIFACTS / "04-mobile-signup.png"))
    print("PASS: Mobile registration screen available")
    assert not errors, "Browser JavaScript exceptions: " + repr(errors)
    print("PASS: No uncaught browser JavaScript exceptions")
    browser.close()
