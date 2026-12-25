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
  await page.route("https://unpkg.com/maplibre-gl@6.23.1/dist/maplibre-gl.css", route => route.fulfill({status:200,contentType:"text/css",body:".maplibregl-ctrl{display:block}"}));
  await page.route("https://unpkg.com/maplibre-gl@6.23.1/dist/maplibre-gl.js", route => route.fulfill({status:200,contentType:"application/javascript",body:"(()=>{\nclass FakeMap{\nconstructor(options){this.options=options;this.handlers={};this.zoom=options.zoom||1;this.container=document.getElementById(options.container);this.canvas=document.createElement('canvas');this.canvas.width=900;this.canvas.height=420;this.container.appendChild(this.canvas);window.__testMap=this;setTimeout(()=>this.emit('load',{}),0)}\nonce(name,fn){this.handlers['once:'+name]=fn;return this}\non(name,layerOrFn,fn){const cb=typeof layerOrFn==='function'?layerOrFn:fn;this.handlers[name+':'+(typeof layerOrFn==='string'?layerOrFn:'')]=cb;return this}\nemit(name,event){const cb=this.handlers['once:'+name];if(cb){delete this.handlers['once:'+name];cb(event)}}\naddControl(){return this} addSource(name,source){this.sources=this.sources||{};this.sources[name]={...source,setData(data){this.data=data}};return this} getSource(name){return this.sources?.[name]} addLayer(layer){this.layers=this.layers||{};this.layers[layer.id]=layer;return this}\nsetPaintProperty(){return this} getCanvas(){return this.canvas} getZoom(){return this.zoom} zoomTo(value){this.zoom=value;return this}\nproject(coords){return{x:coords[0]/180*this.container.clientWidth+this.container.clientWidth/2,y:this.container.clientHeight/2-coords[1]/90*this.container.clientHeight}}\nemitLayerClick(properties){this.handlers['click:country-fill']?.({features:[{properties}]})}\n} window.maplibregl={Map:FakeMap,NavigationControl:class{}}})();"}));
  await page.route("https://cdn.jsdelivr.net/npm/pixi.js@8.24.0/dist/pixi.min.js", route => route.fulfill({status:200,contentType:"application/javascript",body:"(()=>{\nclass Container{constructor(){this.children=[];this.position={set:(x,y)=>{this.x=x;this.y=y}};this.visible=true}addChild(child){this.children.push(child);return child}}\nclass Graphics{circle(){return this}fill(){return this}stroke(){return this}}\nclass Text{constructor(config){this.config=config;this.position={set:(x,y)=>{this.x=x;this.y=y}}}}\nclass Application{async init(){this.canvas=document.createElement('canvas');this.renderer={resize:()=>{}};this.stage=new Container();this.ticker={add:()=>{}}}}\nwindow.PIXI={Application,Container,Graphics,Text};})();"}));
  await page.route("**/geojson/world_*.geojson", route =>
    route.fulfill({
      status: 200,
      contentType: "application/geo+json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({
        type: "FeatureCollection",
        features: [
          { type: "Feature", properties: { NAME: "Ecuador", SUBJECTO: "Ecuador", PARTOF: "Ecuador" }, geometry: { type: "Polygon", coordinates: [[[-81, 1], [-75, 1], [-75, -5], [-81, -5], [-81, 1]]] } },
          { type: "Feature", properties: { NAME: "Colombia", SUBJECTO: "Colombia", PARTOF: "Colombia" }, geometry: { type: "Polygon", coordinates: [[[-79, 13], [-66, 13], [-66, -5], [-79, -5], [-79, 13]]] } },
          { type: "Feature", properties: { NAME: "France", SUBJECTO: "France", PARTOF: "France" }, geometry: { type: "Polygon", coordinates: [[[0, 50], [5, 50], [5, 45], [0, 45], [0, 50]]] } },
          { type: "Feature", properties: { NAME: "Germany", SUBJECTO: "Germany", PARTOF: "Germany" }, geometry: { type: "Polygon", coordinates: [[[5, 55], [15, 55], [15, 47], [5, 47], [5, 55]]] } },
          { type: "Feature", properties: { NAME: "Ethiopia (Italy)", SUBJECTO: "Italy", PARTOF: "Ethiopia (Italy)" }, geometry: { type: "Polygon", coordinates: [[[33, 15], [48, 15], [48, 3], [33, 3], [33, 15]]] } },
          { type: "Feature", properties: { NAME: "Mesopotamia (GB)", SUBJECTO: "United Kingdom of Great Britain and Ireland", PARTOF: "Mesopotamia (GB)" }, geometry: { type: "Polygon", coordinates: [[[39, 37], [49, 37], [49, 29], [39, 29], [39, 37]]] } }
        ]
      })
    })
  );
  await page.route("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson", route => route.fulfill({status:200,contentType:"application/geo+json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify({type:"FeatureCollection",features:[{type:"Feature",properties:{ADMIN:"Ecuador",SOVEREIGNT:"Ecuador"},geometry:{type:"Polygon",coordinates:[[[-81,1],[-75,1],[-75,-5],[-81,-5],[-81,1]]]}}]})}));
  await page.route("https://www.geoboundaries.org/api/current/gbOpen/AUT/ADM0/", route =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify([{
        boundaryName: "Austria", boundaryISO: "AUT",
        simplifiedGeometryGeoJSON: "https://fixtures.example/austria.geojson"
      }])
    })
  );
  await page.route("https://fixtures.example/austria.geojson", route =>
    route.fulfill({
      status: 200,
      contentType: "application/geo+json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({
        type: "FeatureCollection",
        features: [{
          type: "Feature", properties: { shapeName: "Austria" },
          geometry: { type: "Polygon", coordinates: [[[9, 49], [17, 49], [17, 46], [9, 46], [9, 49]]] }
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
    await page.locator("#order").fill("No invertir en infraestructura");
    const statsBeforeRejectedOrder = await page.locator("#stats").innerText();
    await page.locator("#issue").click();
    assert.match(await page.locator("#orderResult").innerText(), /Orden no ejecutada/);
    assert.equal(await page.locator("#stats").innerText(), statsBeforeRejectedOrder, "una orden negada no debe alterar el estado");
    await page.locator("#order").fill("invertir en infraestructura y mejorar relaciones con Colombia");
    await page.locator("#issue").click();
    assert.match(await page.locator("#orderResult").innerText(), /Orden ambigua/);

    await page.locator('#nav button[data-tab="world"]').click();
    await page.locator("#mapNote").getByText(/aproximación para 1836/).waitFor();
    await page.locator("#mapNote").getByText(/PixiJS activa/).waitFor();
    const eraCoverage = await page.evaluate(async () => { const counts={}; for (const year of [1836,1914,1936,1945,1991,2026]) counts[year]=(await window.setHistoricalMapYear(year)).length; return counts; });
    assert.ok(Object.values(eraCoverage).every(count => count > 0), "cada preset debe cargar geometrías territoriales");
    assert.match(await page.locator("#mapNote").innerText(), /2026/);
    await page.evaluate(() => window.setHistoricalMapYear(1936));
    await page.locator("#mapNote").getByText(/aproximación para 1936/).waitFor();
    const mapCheck = await page.evaluate(() => ({
      layers: Object.keys(window.__testMap.layers || {}),
      features: window.__testMap.sources["strategic-countries"].data.features.map(f => f.properties)
    }));
    assert.ok(mapCheck.layers.includes("country-labels"), "el mapa histórico debe mostrar nombres de territorios");
    assert.ok(mapCheck.features.some(p => p.strategicName === "Ethiopia" && p.territoryName === "Ethiopia (Italy)"), "Etiopía debe aparecer independiente en la referencia 1936");
    assert.ok(mapCheck.features.some(p => p.strategicName === "Iraq" && p.territoryName === "Mesopotamia (GB)"), "Mesopotamia debe reasignarse a Iraq");
    assert.ok(mapCheck.features.some(p => p.strategicName === "Austria"), "Austria debe separarse visualmente de Alemania");
    await page.evaluate(() => window.__testMap.emitLayerClick({strategicName:"Ecuador",territoryName:"Ecuador",sourceYear:1938,sourceLicense:"GPL-3.0"}));
    assert.match(await page.locator("#selectedInfo").innerText(), /Ecuador/);

    await page.locator("#load13000Admin").click();
    await page.locator("#provinceInfo").getByText(/2 divisiones ADM1 cargadas/).waitFor();
    assert.match(await page.locator("#provinceInfo").innerText(), /No incluye cantones, municipios, distritos/);
    assert.equal(await page.locator("#adminLevelSelect").inputValue(), "ADM1");
    assert.equal(await page.locator("#adminGeoMap path").count(), 2);
    await page.locator("#adminGeoMap path[data-province=\"Guayas\"]").click();
    assert.match(await page.locator("#provinceInfo").innerText(), /Guayas/);
    assert.equal(await page.locator("#adminGeoMap path[data-province=\"Guayas\"]").getAttribute("aria-pressed"), "true");
    assert.match(await page.locator("#adminCountNote").innerText(), /2 unidades administrativas/);
    assert.equal(await page.locator("#adminCountrySelect").inputValue(), "ECU");
    await page.locator("#adminSearch").fill("Azuay");
    assert.equal(await page.locator("#provinceList .country").count(), 1);
    await page.locator("#adminSearch").fill("");
    await page.locator("#countrySearch").fill("Canadá");
    assert.equal(await page.locator("#countries .country").count(), 1);
    assert.match(await page.locator("#countryCount").innerText(), /1 de 56/);
    await page.locator("#countrySearch").fill("");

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
    await page.evaluate(() => window.__testMap.emitLayerClick({strategicName:"Colombia",territoryName:"Colombia",sourceYear:1938,sourceLicense:"GPL-3.0"}));
    await page.locator("#next").click();
    assert.equal(await page.locator("#turnReportTabs button").count(), 5);
    assert.match(await page.locator("#turnReportPanel").innerText(), /Economía mundial/);
    await page.locator("#turnTabEconomy").click();
    assert.match(await page.locator("#turnReportPanel").innerText(), /Economía mundial/);
    await page.locator("#turnTabPolitics").click();
    assert.match(await page.locator("#turnTabPolitics").getAttribute("aria-selected"), /true/);
    await page.locator("#turnTabOverview").click();
    await page.locator("#closeTurnReport").click();
    assert.match(await page.locator("#date").innerText(), /Turno 2/);
    assert.match(await page.locator("#selectedInfo").innerText(), /Pagó tributo/);
    await page.locator('#nav button[data-tab="diplomacy"]').click();
    const npcDiplomacy = await page.locator("#relations").innerText();
    assert.doesNotMatch(npcDiplomacy, /Francia/, "la IA no debe negociar automáticamente usando el país del jugador");
    assert.doesNotMatch(npcDiplomacy, /Acuerdo de cooperación económica aceptado/, "los pactos automáticos deben ocurrir entre países no controlados por el jugador");
    assert.match(npcDiplomacy, /Relaciones bilaterales/);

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
