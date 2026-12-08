// Regenerates img/roof.png, img/trim.png and img/wall.png from tools/render-frosting.html.
// Usage: node tools/render-frosting.js   (needs Playwright with Chromium)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("file://" + path.join(__dirname, "render-frosting.html"));
  await p.waitForFunction(() => window.result, null, { timeout: 120000 });
  const r = await p.evaluate(() => window.result);
  for (const k of ["roof", "trim", "wall"]) {
    fs.writeFileSync(path.join(__dirname, "..", "img", k + ".png"), Buffer.from(r[k].split(",")[1], "base64"));
  }
  await b.close();
  console.log("wrote img/roof.png, img/trim.png and img/wall.png");
})();
