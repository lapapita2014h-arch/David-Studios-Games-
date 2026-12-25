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
  page.route("https://www.geoboundaries.org/api/current/gbOpen/ALL/ADM0/", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify([
        {
          boundaryName: "Ecuador",
          boundaryISO: "ECU",
          boundaryType: "ADM0",
          simplifiedGeometryGeoJSON: "https://fixtures.example/ecuador-adm0.geojson"
        },
        {
          boundaryName: "Colombia",
          boundaryISO: "COL",
          boundaryType: "ADM0",
          simplifiedGeometryGeoJSON: "https://fixtures.example/colombia-adm0.geojson"
        }
      ])
    })
  );
  await page.route("https://fixtures.example/ecuador-adm0.geojson", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/geo+json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({
        type: "FeatureCollection",
        features: [{
          type: "Feature",
          properties: { shapeName: "Ecuador" },
          geometry: { type: "Polygon", coordinates: [[[-81, 1], [-75, 1], [-75, -5], [-81, -5], [-81, 1]]] }
        }]
      })
    })
  );
  await page.route("https://fixtures.example/colombia-adm0.geojson", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/geo+json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({
        type: "FeatureCollection",
        features: [{
          type: "Feature",
          properties: { shapeName: "Colombia" },
          geometry: { type: "Polygon", coordinates: [[[-79, 13], [-66, 13], [-66, -5], [-79, -5], [-79, 13]]] }
        }]
      })
    })
  );
  await page.route("https://www.geoboundaries.org/api/current/gbOpen/ALL/ADM1/", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify([
        {
          boundaryName: "Ecuador",
          boundaryISO: "ECU",
          boundaryType: "ADM1",
          boundaryYearRepresented: "2024",
          boundaryLicense: "CC BY 4.0",
          simplifiedGeometryGeoJSON: "https://fixtures.example/ecuador-adm1.geojson"
        },
        {
          boundaryName: "Ecuador",
          boundaryISO: "ECU",
          boundaryType: "ADM2",
          simplifiedGeometryGeoJSON: "https://fixtures.example/ecuador-adm2.geojson"
        }
      ])
    })
  );
  await page.route("https://fixtures.example/ecuador-adm1.geojson", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/geo+json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { shapeName: "Azuay", shapeID: "ECU-ADM1-1" },
            geometry: { type: "Polygon", coordinates: [[[-79, -3], [-78, -3], [-78, -2], [-79, -3]]] }
          },
          {
            type: "Feature",
            properties: { shapeName: "Guayas", shapeID: "ECU-ADM1-2" },
            geometry: { type: "Polygon", coordinates: [[[-80, -2], [-79, -2], [-79, -1], [-80, -2]]] }
          }
        ]
      })
    })
  );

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

    await page.locator("#load13000Admin").click();
    await page.locator("#provinceInfo").getByText(/2 divisiones ADM1 cargadas/).waitFor();
    assert.match(await page.locator("#provinceInfo").innerText(), /No incluye cantones, municipios, distritos/);
    assert.equal(await page.locator("#adminLevelSelect").inputValue(), "ADM1");
    assert.equal(await page.locator("#adminGeoMap path").count(), 2);
    assert.match(await page.locator("#adminCountNote").innerText(), /2 divisiones ADM1/);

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
    await page.locator("#next").click();
    await page.locator("#closeTurnReport").click();
    assert.match(await page.locator("#date").innerText(), /Turno 2/);
    assert.match(await page.locator("#selectedInfo").innerText(), /Pagó tributo/);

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
