from playwright.sync_api import sync_playwright

def verify_hole_results(page):
    # Enable console logging
    page.on("console", lambda msg: print(f"Console: {msg.text}"))
    page.on("pageerror", lambda err: print(f"Page Error: {err}"))

    page.goto("file:///app/index.html")

    # Ensure JS has run. The inputs are added in DOMContentLoaded.
    try:
        page.wait_for_selector('input[name="hole1SI"]', timeout=5000)
    except Exception as e:
        print(f"Timeout waiting for inputs: {e}")
        return

    # Fill in player names
    page.fill('#playerAName', 'Player A')
    page.fill('#playerBName', 'Player B')
    page.fill('#playerCName', 'Player C')
    page.fill('#playerDName', 'Player D')

    # Fill in handicap indexes (REQUIRED)
    page.fill('#playerAIndex', '10')
    page.fill('#playerBIndex', '15')
    page.fill('#playerCIndex', '20')
    page.fill('#playerDIndex', '25')

    # Fill in basic course info
    page.fill('#courseName', 'Test Course')
    page.fill('#teeName', 'White')
    page.fill('#slopeRating', '113')
    page.fill('#courseRating', '72.0')
    page.fill('#par', '72')

    # Fill in Stroke Indexes (1-18)
    for i in range(1, 19):
        page.fill(f'input[name="hole{i}SI"]', str(i))

    # Click Submit Setup
    page.click('#submitSetup')

    # Check if there are any validation errors displayed in notification area
    try:
        # Wait a brief moment for validation to potentially happen
        page.wait_for_selector('#dynamicMessageArea', state="visible", timeout=1000)
        msg = page.locator('#dynamicMessageArea').text_content()
        print(f"Validation Message: {msg}")
    except:
        pass

    # Enter scores for Hole 1 to trigger result rendering
    # Wait for score entry section to appear. Increase timeout as setup might take a ms.
    page.wait_for_selector('#scoreEntrySection', state="visible", timeout=5000)

    page.fill('#playerAScore', '4')
    page.fill('#playerBScore', '5')
    page.fill('#playerCScore', '4')
    page.fill('#playerDScore', '5')

    # Submit scores
    page.click('#submitScoresForHole')

    # Wait for the results to appear
    page.wait_for_selector('#holeResultsContainer .hole-result-item')

    # Take a screenshot of the results section
    element = page.locator('#holeResultsSection')
    element.screenshot(path="/app/verification/hole_results.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            verify_hole_results(page)
        finally:
            browser.close()
