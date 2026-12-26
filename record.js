// Run: npm i playwright && npx playwright install chromium && node record.js
const { chromium, devices } = require('playwright');

const URL = 'https://crazybuilds.labs-maxin.workers.dev/';
const SPEED = 250; // scroll speed in pixels per second

const profiles = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { ...devices['Pixel 7'] },
};

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [name, options] of Object.entries(profiles)) {
      const context = await browser.newContext({
        ...options,
        recordVideo: { dir: 'videos', size: options.viewport },
      });
      const page = await context.newPage();
      await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
      await page.waitForTimeout(3000); // let intro animations play

      // Scroll with the mouse wheel so scroll-triggered effects fire
      const { width, height } = page.viewportSize();
      await page.mouse.move(width / 2, height / 2);
      const total = await page.evaluate(
        () => document.documentElement.scrollHeight - innerHeight
      );
      const step = SPEED / 30;
      for (let y = 0; y < total; y += step) {
        await page.mouse.wheel(0, step);
        await page.waitForTimeout(33);
      }
      await page.waitForTimeout(2000);

      const video = page.video();
      await context.close(); // finalizes the video
      await video.saveAs(`videos/${name}.webm`);
      await video.delete();
      console.log(`Saved videos/${name}.webm`);
    }
  } finally {
    await browser.close();
  }
})();
