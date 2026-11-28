import type { Page } from 'playwright-core';

/** Back up trip and Sign out sit in the menu at the end of the bar. */
export async function openMenu(page: Page) {
  await page.locator('#menuButton').click();
  await page.locator('#menu').waitFor();
}

export async function chooseLanguage(page: Page, language: string) {
  if (await page.locator('html').getAttribute('lang') === language) return;
  await openMenu(page);
  await page.locator('#languageSwitch').selectOption(language);
  await page.locator('#menu').waitFor({ state: 'hidden' });
}

export async function editMappedStop(page: Page, name: string) {
  await page.locator('#stops').getByText(name, { exact: true }).first().click();
  await page.locator('.leaflet-popup').last().locator('.stop-popup button').click();
}

export async function toggleWholeTrip(page: Page) {
  await openMenu(page);
  await page.locator('#wholeTrip').click();
}

export async function backUpTrip(page: Page) {
  await openMenu(page);
  await page.locator('#export').click();
}

/** On a phone the list is a sheet over the map. The handle raises it over the map and lowers it again. Returns once it rests. */
export async function restSheet(page: Page, stop: 'half' | 'full') {
  if (await page.locator('body').getAttribute('data-sheet') !== stop) await page.locator('#sheetHandle').click();
  await page.locator(`body[data-sheet="${stop}"]:not([data-sheet-moving])`).waitFor();
}
