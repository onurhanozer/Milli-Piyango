from playwright.sync_api import sync_playwright
import os

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    # Load the local file
    file_path = os.path.abspath("chance_games_simulation/index.html")
    page.goto(f"file://{file_path}")

    # Check title
    print("Page title:", page.title())

    # Check initial state
    print("Checking initial state...")
    draw_count = page.locator("#draw-count")
    print("Draw count:", draw_count.inner_text())

    # Start simulation
    print("Starting simulation...")
    page.click("#start-btn")

    # Wait a bit for simulation to run
    page.wait_for_timeout(2000)

    # Check if draw count increased
    new_draw_count = draw_count.inner_text()
    print("New draw count:", new_draw_count)

    # Take screenshot
    page.screenshot(path="verification/simulation_running.png")

    # Stop simulation
    page.click("#start-btn")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
