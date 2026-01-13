from playwright.sync_api import sync_playwright

def verify_optimization(page):
    page.on("console", lambda msg: print(f"Browser Console: {msg.text}"))
    page.on("pageerror", lambda err: print(f"Browser Error: {err}"))

    page.goto('http://localhost:8000')

    # Check if strokeIndexInputsContainer exists
    container = page.locator('#strokeIndexInputsContainer')

    # Wait for the script to execute and populate the container
    # Just wait for load event/network idle
    page.wait_for_load_state("networkidle")

    # Check if container is visible
    is_visible = container.is_visible()
    print(f"Container visible: {is_visible}")

    # Check content
    html_content = container.inner_html()
    print(f"Container HTML content length: {len(html_content)}")
    if len(html_content) < 100:
         print(f"Container content: {html_content}")

    # Assert there are 18 inputs
    count = container.locator('.si-input-group').count()
    print(f"Found {count} inputs")

    if count != 18:
        raise Exception(f"Expected 18 inputs, found {count}")

    # Verify first and last
    first_label = container.locator('.si-input-group').first.locator('label').text_content()
    last_label = container.locator('.si-input-group').last.locator('label').text_content()

    print(f"First: {first_label}, Last: {last_label}")

    if "Hole 1 SI:" not in first_label:
        raise Exception("First label incorrect")
    if "Hole 18 SI:" not in last_label:
        raise Exception("Last label incorrect")

    # Take screenshot of the section
    container.scroll_into_view_if_needed()
    page.screenshot(path='verification/optimization.png')

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    try:
        verify_optimization(page)
    except Exception as e:
        print(f"Verification failed: {e}")
        page.screenshot(path='verification/error_debug.png')
    finally:
        browser.close()
