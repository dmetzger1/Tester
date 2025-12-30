from playwright.sync_api import sync_playwright
import os

def debug_setup():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        cwd = os.getcwd()
        page.goto(f'file://{cwd}/index.html')

        # Fill setup
        page.fill('#playerAName', 'Bolt')
        page.fill('#playerBName', 'Jules')
        page.fill('#playerCName', 'User')
        page.fill('#playerDName', 'Guest')
        page.fill('#courseName', 'Test Course')
        page.fill('#teeName', 'Blue')
        page.fill('#slopeRating', '113')
        page.fill('#courseRating', '72.0')
        page.fill('#par', '72')
        for i in range(1, 19):
            page.fill(f'#hole{i}SI', str(i))

        page.click('#submitSetup')

        # Check if score entry section is visible
        if page.is_visible('#scoreEntrySection'):
            print('Score entry section is visible')
        else:
            print('Score entry section NOT visible')
            page.screenshot(path='verification/debug_setup.png')

        # Check for errors in console? (Need to listen to events, but let's just screenshot)

        browser.close()

if __name__ == '__main__':
    debug_setup()
