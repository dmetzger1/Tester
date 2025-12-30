from playwright.sync_api import sync_playwright
import os

def verify_hole_results():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        # Load index.html locally
        cwd = os.getcwd()
        page.goto(f'file://{cwd}/index.html')

        # Setup basic round
        page.fill('#playerAName', 'Bolt')
        page.fill('#playerBName', 'Jules')
        page.fill('#playerCName', 'User')
        page.fill('#playerDName', 'Guest')

        page.fill('#playerAIndex', '0')
        page.fill('#playerBIndex', '0')
        page.fill('#playerCIndex', '0')
        page.fill('#playerDIndex', '0')

        page.fill('#courseName', 'Test Course')
        page.fill('#teeName', 'Blue')
        page.fill('#slopeRating', '113')
        page.fill('#courseRating', '72.0')
        page.fill('#par', '72')

        # Fill SIs
        for i in range(1, 19):
            page.fill(f'#hole{i}SI', str(i))

        page.click('#submitSetup')

        # Enter scores for hole 1
        page.fill('#playerAScore', '4')
        page.fill('#playerBScore', '5')
        page.fill('#playerCScore', '4')
        page.fill('#playerDScore', '5')

        page.click('#submitScoresForHole')

        # Verify hole results section
        page.wait_for_selector('#holeResultsContainer .hole-result-item')

        # Screenshot
        page.screenshot(path='verification/hole_results.png', full_page=True)
        print('Screenshot saved to verification/hole_results.png')

        browser.close()

if __name__ == '__main__':
    verify_hole_results()
