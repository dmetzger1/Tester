import { test, expect } from '@playwright/test';

test('verify edit hole selector is populated correctly', async ({ page }) => {
  // 1. Go to the page
  await page.goto('http://localhost:8000');

  // 2. Setup the round (fill required fields)
  await page.fill('#playerAName', 'Bolt');
  await page.fill('#playerBName', 'Speed');
  await page.fill('#playerCName', 'Flash');
  await page.fill('#playerDName', 'Zoom');

  await page.fill('#courseName', 'Performance Links');
  await page.fill('#teeName', 'Gold');
  await page.fill('#slopeRating', '113');
  await page.fill('#courseRating', '72');
  await page.fill('#par', '72');

  // Fill stroke indexes (1-18)
  for (let i = 1; i <= 18; i++) {
    await page.fill(`#hole${i}SI`, i.toString());
  }

  // Submit setup
  await page.click('#submitSetup');

  // Verify we are on score entry
  await expect(page.locator('#scoreEntrySection')).toBeVisible();

  // 3. Submit scores for Hole 1
  await page.fill('#playerAScore', '4');
  await page.fill('#playerBScore', '4');
  await page.fill('#playerCScore', '5');
  await page.fill('#playerDScore', '3');

  await page.click('#submitScoresForHole');

  // 4. Verify "Hole 1" is in the edit selector
  const editSelector = page.locator('#editHoleSelector');
  await expect(editSelector).toBeVisible();

  // Check if option with text "Hole 1" exists
  const option = editSelector.locator('option', { hasText: 'Hole 1' });
  await expect(option).toHaveCount(1);

  // 5. Submit scores for Hole 2
  await page.fill('#playerAScore', '3');
  await page.fill('#playerBScore', '3');
  await page.fill('#playerCScore', '4');
  await page.fill('#playerDScore', '5');

  await page.click('#submitScoresForHole');

  // 6. Verify "Hole 2" is also in the edit selector
  const option2 = editSelector.locator('option', { hasText: 'Hole 2' });
  await expect(option2).toHaveCount(1);
});
