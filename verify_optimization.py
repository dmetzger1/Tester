import json
from playwright.sync_api import sync_playwright, expect
import time

def verify_setup(page):
    # Capture console logs
    page.on("console", lambda msg: print(f"Console: {msg.text}"))
    page.on("pageerror", lambda exc: print(f"PageError: {exc}"))

    print("Navigating to page...")
    page.goto("http://localhost:8080/index.html")

    # Wait a bit to let JS run
    time.sleep(2)

    print("Checking if script.js loaded...")
    # Check if a global variable from script.js exists
    is_loaded = page.evaluate("typeof roundData !== 'undefined'")
    print(f"roundData defined: {is_loaded}")

    if not is_loaded:
        print("script.js did not load correctly.")
        return

    print("Waiting for SI inputs...")
    try:
        page.wait_for_selector("#hole1SI", state="visible", timeout=5000)
    except:
        print("Timeout waiting for #hole1SI. Dumping HTML...")
        print(page.content())
        return

    # Fill setup form
    print("Filling setup form...")
    page.fill("#playerAName", "Alice")
    page.fill("#playerAIndex", "10.0")
    page.fill("#playerBName", "Bob")
    page.fill("#playerBIndex", "12.0")
    page.fill("#playerCName", "Charlie")
    page.fill("#playerCIndex", "15.0")
    page.fill("#playerDName", "Dave")
    page.fill("#playerDIndex", "18.0")

    page.fill("#courseName", "Test Course")
    page.fill("#teeName", "Blue")
    page.fill("#slopeRating", "113")
    page.fill("#courseRating", "72.0")
    page.fill("#par", "72")

    # Fill SI
    print("Filling SIs...")
    for i in range(1, 19):
        page.fill(f"#hole{i}SI", str(i))

    print("Submitting setup...")
    page.click("#submitSetup")

    # Verify we are on score entry
    print("Verifying score entry section...")
    expect(page.locator("#scoreEntrySection")).to_be_visible()

    # Verify hole result container is empty initially or initialized
    # Our optimization touches updateHoleByHoleResultsDisplay and renderAllHoleResults
    # Let's enter scores for Hole 1 to trigger update

    print("Entering scores...")
    page.fill("#playerAScore", "4")
    page.fill("#playerBScore", "4")
    page.fill("#playerCScore", "5")
    page.fill("#playerDScore", "5")

    print("Submitting scores...")
    page.click("#submitScoresForHole")

    # Verify results displayed
    print("Verifying results...")
    expect(page.locator("#holeResultsContainer")).not_to_be_empty()
    expect(page.locator("#holeResultDisplay-1")).to_be_visible()

    # Screenshot
    print("Taking screenshot...")
    page.screenshot(path="verification.png", full_page=True)
    print("Done.")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        try:
            verify_setup(page)
        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()
