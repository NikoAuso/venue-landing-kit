import { expect, test } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { SiteContent } from '../../src/lib/sections';

// The default deploy's preset has no gallery, so this runs against the
// DEMO_MODE server from playwright.config.ts, on every preset that enables one.
const DEMO_URL = 'http://127.0.0.1:14323';
const presetsDir = fileURLToPath(new URL('../../presets', import.meta.url));

// Lighthouse `unsized-images`: without both attributes the browser cannot
// reserve the space of a photo before it loads.
test('gallery images declare their intrinsic size on every preset', async ({ page }) => {
  let galleries = 0;

  for (const preset of readdirSync(presetsDir)) {
    const { content } = (await import(`../../presets/${preset}/content.ts`)) as {
      content: SiteContent;
    };
    for (const section of content.sections) {
      if (!section.enabled || section.type !== 'gallery') continue;
      galleries++;

      await page.goto(`${DEMO_URL}/demo/${preset}`);
      const images = page.locator(`#${section.id} img`);
      await expect(images).toHaveCount(section.data.images.length);
      for (const image of await images.all()) {
        await expect(image).toHaveAttribute('width', /^[1-9]\d*$/);
        await expect(image).toHaveAttribute('height', /^[1-9]\d*$/);
      }
    }
  }

  test.skip(galleries === 0, 'no preset enables a gallery');
});
