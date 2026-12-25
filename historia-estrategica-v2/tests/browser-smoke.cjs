const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

(async () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const server = http.createServer((request, response) => {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(html);
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true
  });
  const errors = [];
  page.setDefaultTimeout(7000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("dialog", (dialog) => dialog.accept());

  try {
    await page.goto("http://127.0.0.1:" + address.port + "/", { waitUntil: "domcontentloaded" });
    await page.locator("#date").waitFor();
    assert.match(await page.locator("#date").innerText(), /1836/);

    await page.locator("#menuOpen").click();
    const drawerText = await page.locator("#mainDrawer").innerText();
    assert.match(drawerText, /PRESETS/);
    assert.match(drawerText, /PARTIDAS/);
    assert.match(drawerText, /COMUNIDADES/);
    await page.locator("#menuClose").click();

    for (const tab of ["country", "economy", "diplomacy", "technology", "events", "scenarios", "world"]) {
      await page.locator('#nav button[data-tab="' + tab + '"]').click();
      assert.equal(await page.locator("#tab-" + tab).isVisible(), true, "pestaña no visible: " + tab);
    }

    await page.locator('#nav button[data-tab="economy"]').click();
    const industryBeforeAdvisor = await page.locator("#economyInfo .tile:nth-child(2) h2").innerText();
    await page.locator("#advisorOpen").click();
    assert.equal(await page.locator("#advisorPanel").isVisible(), true);
    assert.match(await page.locator("#advisorStatus").innerText(), /modelo externo no conectado/);
    await page.locator("#advisorInput").fill("invertir en infraestructura");
    await page.locator("#advisorForm button[type=submit]").click();
    assert.equal(await page.locator("#economyInfo .tile:nth-child(2) h2").innerText(), industryBeforeAdvisor);
    await page.locator("#advisorInput").fill("analiza la situación de mi país");
    await page.locator("#advisorForm button[type=submit]").click();
    assert.match(await page.locator("#advisorMessages").innerText(), /Diagnóstico de Ecuador/);
    await page.locator("#advisorClose").click();

    await page.locator('#nav button[data-tab="world"]').click();
    await page.locator('#worldmap [data-country="Ecuador"]').click();
    assert.match(await page.locator("#selectedInfo").innerText(), /Ecuador/);

    await page.locator('#nav button[data-tab="economy"]').click();
    const industryBefore = Number(await page.locator("#economyInfo .tile:nth-child(2) h2").innerText());
    await page.locator("#invest").click();
    const industryAfter = Number(await page.locator("#economyInfo .tile:nth-child(2) h2").innerText());
    assert.equal(industryAfter, industryBefore + 4);

    await page.locator('#nav button[data-tab="diplomacy"]').click();
    await page.locator("#dipTarget").selectOption("Colombia");
    for (let attempt = 0; attempt < 5; attempt++) await page.locator("#diplomacyAction").click();
    await page.locator("#subjectType").selectOption("vassal");
    await page.locator("#subjectAction").click();
    assert.match(await page.locator("#subjectInfo").innerText(), /tributo 2\/turno/);

    await page.locator('#nav button[data-tab="world"]').click();
    await page.locator('#worldmap [data-country="Colombia"]').click();
    await page.locator("#next").evaluate((button) => button.click());
    await page.locator("#turnReport.open").waitFor();
    await page.locator("#closeTurnReport").evaluate((button) => button.click());
    await page.waitForFunction(() => {
      const saved = JSON.parse(localStorage.getItem("historia-estrategica-autosave-v1") || "null");
      return saved && saved.game && saved.game.turn === 2;
    });
    assert.match(await page.locator("#date").innerText(), /Turno 2/);
    assert.match(await page.locator("#selectedInfo").innerText(), /Pagó tributo/);

    const autoSave = await page.evaluate(() => JSON.parse(localStorage.getItem("historia-estrategica-autosave-v1")));
    assert.equal(autoSave.format, "historia-estrategica-save");
    assert.equal(autoSave.game.turn, 2);

    await page.reload();
    await page.locator("#recoverAutoSave").click();
    assert.match(await page.locator("#date").innerText(), /Turno 2/);
    assert.match(await page.locator("#selectedInfo").innerText(), /Pagó tributo/);

    const downloadPromise = page.waitForEvent("download");
    await page.locator("#exportSave").click();
    const download = await downloadPromise;
    const backupBuffer = fs.readFileSync(await download.path());
    assert.match(backupBuffer.toString("utf8"), /historia-estrategica-save/);
    await page.locator("#importFile").setInputFiles({
      name: "campana-respaldo.json",
      mimeType: "application/json",
      buffer: backupBuffer
    });
    assert.match(await page.locator("#date").innerText(), /Turno 2/);

    await page.locator("#save").click();
    const saved = await page.evaluate(() => Boolean(localStorage.getItem("historia-estrategica-slot-guardado-rapido")));
    assert.equal(saved, true);

    await page.reload();
    await page.locator("#load").click();
    assert.match(await page.locator("#selectedInfo").innerText(), /Pagó tributo/);
    await page.locator('#nav button[data-tab="diplomacy"]').click();
    assert.match(await page.locator("#subjectInfo").innerText(), /Colombia/);

    const horizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    assert.equal(horizontalOverflow, false, "la vista móvil tiene desbordamiento horizontal");
    assert.deepEqual(errors, [], "la página produjo errores de consola o JavaScript");

    process.stdout.write("Browser smoke tests passed: map, economy, diplomacy, turns, saves, mobile viewport.\n");
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
