const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
const gameScript = scripts.join("\n");

function createGame() {
  const elements = new Map();
  const documentListeners = new Map();
  let createdElement = 0;

  function getElement(id) {
    if (!elements.has(id)) {
      const listeners = new Map();
      elements.set(id, {
        id,
        value: "",
        textContent: "",
        innerHTML: "",
        dataset: {},
        style: {},
        attributes: {},
        scrollTop: 0,
        scrollHeight: 0,
        classList: {
          add() {},
          remove() {},
          toggle() {},
          contains() { return false; }
        },
        addEventListener(name, callback) {
          if (!listeners.has(name)) listeners.set(name, []);
          listeners.get(name).push(callback);
        },
        setAttribute(name, value) { this.attributes[name] = value; },
        appendChild() {},
        focus() {},
        closest() { return null; },
        listeners
      });
    }
    return elements.get(id);
  }

  const document = {
    getElementById: getElement,
    querySelectorAll() { return []; },
    addEventListener(name, callback) {
      if (!documentListeners.has(name)) documentListeners.set(name, []);
      documentListeners.get(name).push(callback);
    },
    dispatchEvent(event) {
      for (const callback of documentListeners.get(event.type) || []) callback(event);
    },
    createElement() {
      return getElement("test-created-" + (++createdElement));
    }
  };

  const localStorage = Object.create({
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(this, key) ? this[key] : null;
    },
    setItem(key, value) { this[key] = String(value); },
    removeItem(key) { delete this[key]; }
  });

  const alerts = [];
  const context = vm.createContext({
    document,
    localStorage,
    alert: (message) => alerts.push(String(message)),
    confirm: () => true,
    prompt: () => "Partida de prueba",
    structuredClone,
    Event: class Event {
      constructor(type) { this.type = type; }
    }
  });

  vm.runInContext(
    gameScript + "\n;globalThis.__gameTest = { getState: () => state, resolveTurn, restoreSavedState, render, openCampaignSetup, getAdminData: () => ({ countries: adminCountries, catalog: globalAdmin1 }) };",
    context,
    { timeout: 1500 }
  );

  return {
    api: context.__gameTest,
    elements,
    document,
    localStorage,
    alerts
  };
}

test("inicia con 56 países jugables y catálogos administrativos sin duplicados", () => {
  const game = createGame();
  const countries = game.api.getState().countries.map((country) => country.name);
  const admin = game.api.getAdminData();
  const divisions = Object.values(admin.catalog).flat();

  assert.equal(countries.length, 56);
  assert.equal(new Set(countries).size, 56);
  assert.equal(admin.countries.length, 74);
  assert.equal(divisions.length, 1742);
  assert.equal(admin.catalog.Argelia?.length || admin.catalog["Argelia"].length, 69);
  assert.equal(admin.catalog.Vietnam.length, 34);
  assert.ok(admin.catalog.Kenia.length >= 47);
  assert.ok(admin.catalog.Ecuador.some((unit) => unit.name === "Azuay"));
  assert.equal(admin.catalog["Reino Unido"].map(unit => unit.name).join("|"), "Inglaterra|Escocia|Gales|Irlanda del Norte");
  assert.match(html, /id="maplibreMap"/);
  assert.match(html, /addSource\("strategic-countries"/);
  assert.match(html, /strategicName:/);
  assert.match(html, /loadRealWorldMap\(\)/);
  assert.equal(game.api.getState().turnLength, "month");
});

test("los buscadores filtran países y divisiones administrativas", () => {
  const game = createGame();
  const countrySearch = game.document.getElementById("countrySearch");
  countrySearch.value = "Canadá";
  countrySearch.listeners.get("input")[0]();
  assert.match(game.document.getElementById("countries").innerHTML, /Canadá/);
  assert.doesNotMatch(game.document.getElementById("countries").innerHTML, /Ecuador/);
  assert.match(game.document.getElementById("countryCount").textContent, /1 de 56/);

  countrySearch.value = "";
  countrySearch.listeners.get("input")[0]();
  const adminSearch = game.document.getElementById("adminSearch");
  adminSearch.value = "Azuay";
  adminSearch.listeners.get("input")[0]();
  assert.match(game.document.getElementById("provinceList").innerHTML, /Azuay/);
  assert.doesNotMatch(game.document.getElementById("provinceList").innerHTML, /Guayas/);
});

test("los turnos mensuales, trimestrales y anuales avanzan correctamente", () => {
  const game = createGame();
  const state = game.api.getState();

  game.api.resolveTurn();
  assert.equal(state.month, 2);
  assert.equal(state.year, 1836);

  state.turnLength = "quarter";
  game.api.resolveTurn();
  assert.equal(state.month, 5);
  assert.equal(state.year, 1836);

  state.turnLength = "year";
  game.api.resolveTurn();
  assert.equal(state.month, 5);
  assert.equal(state.year, 1837);
});

test("la IA no toma decisiones por el país del jugador, pero sí por países no jugables", () => {
  const game = createGame();
  const state = game.api.getState();
  const ecuador = state.countries.find((country) => country.name === "Ecuador");
  const industry = ecuador.industry;
  const memoryBefore = ecuador.aiMemory ? ecuador.aiMemory.length : 0;

  game.api.resolveTurn();
  assert.equal(ecuador.industry, industry);
  assert.equal(ecuador.aiMemory ? ecuador.aiMemory.length : 0, memoryBefore);

  state.player = "Colombia";
  const before = ecuador.industry;
  game.api.resolveTurn();
  assert.equal(ecuador.industry, before + 1);
  assert.ok(ecuador.aiMemory.length >= memoryBefore + 1);
  assert.ok(ecuador.aiMemory.some((entry) => /Priorizó el desarrollo industrial/.test(entry)));
});

test("los cinco niveles de dificultad producen resultados distintos en turnos mensuales", () => {
  const outcomes = [];
  for (const difficulty of ["very-easy", "easy", "normal", "hard", "impossible"]) {
    const game = createGame();
    const state = game.api.getState();
    state.difficulty = difficulty;
    const ecuador = state.countries.find((country) => country.name === "Ecuador");

    for (let turn = 0; turn < 12; turn++) game.api.resolveTurn();
    outcomes.push({ difficulty, treasury: ecuador.treasury, population: ecuador.population });
  }

  for (let i = 1; i < outcomes.length; i++) {
    assert.ok(outcomes[i - 1].treasury > outcomes[i].treasury, "tesoro no diferencia " + outcomes[i].difficulty);
    assert.ok(outcomes[i - 1].population > outcomes[i].population, "población no diferencia " + outcomes[i].difficulty);
  }
});

test("vasallo, títere y satélite exigen relaciones y cobran el coste correcto", () => {
  const cases = [
    { type: "vassal", relation: 20, cost: 18, tribute: 2 },
    { type: "puppet", relation: 45, cost: 30, tribute: 3 },
    { type: "satellite", relation: 15, cost: 12, tribute: 1 }
  ];

  for (const item of cases) {
    const game = createGame();
    const state = game.api.getState();
    const player = state.countries.find((country) => country.name === "Ecuador");
    const target = state.countries.find((country) => country.name === "Colombia");
    target.ai = "diplomático";
    target.relations.Ecuador = item.relation;
    game.document.getElementById("dipTarget").value = "Colombia";
    game.document.getElementById("subjectType").value = item.type;

    const moneyBefore = player.treasury;
    game.document.getElementById("subjectAction").onclick();

    assert.equal(target.overlord, "Ecuador");
    assert.equal(target.subjectType, item.type);
    assert.equal(target.previousAi, "diplomático");
    assert.match(game.document.getElementById("subjectInfo").innerHTML, new RegExp("tributo " + item.tribute + "/turno"));
    assert.equal(moneyBefore - player.treasury, item.cost);

    target.treasury = 10;
    const playerBeforeTurn = player.treasury;
    game.api.resolveTurn();
    assert.equal(target.treasury, Number((10 + 1.56 - item.tribute).toFixed(2)));
    assert.equal(player.treasury, Number((playerBeforeTurn + 1.22 + item.tribute).toFixed(2)));

    game.document.getElementById("independenceAction").onclick();
    assert.equal(target.overlord, undefined);
    assert.equal(target.subjectType, undefined);
    assert.equal(target.ai, "diplomático");
    assert.equal(target.previousAi, undefined);
  }
});

test("una negociación rechazada por umbral o fondos no cambia la partida", () => {
  const game = createGame();
  const state = game.api.getState();
  const player = state.countries.find((country) => country.name === "Ecuador");
  const target = state.countries.find((country) => country.name === "Colombia");
  game.document.getElementById("dipTarget").value = "Colombia";
  game.document.getElementById("subjectType").value = "puppet";

  target.relations.Ecuador = 44;
  const initialMoney = player.treasury;
  game.document.getElementById("subjectAction").onclick();
  assert.equal(target.overlord, undefined);
  assert.equal(player.treasury, initialMoney);

  target.relations.Ecuador = 45;
  player.treasury = 29;
  game.document.getElementById("subjectAction").onclick();
  assert.equal(target.overlord, undefined);
  assert.equal(player.treasury, 29);
});

test("la diplomacia autónoma registra propuestas rechazadas sin tocar el tesoro del jugador", () => {
  const game = createGame();
  const state = game.api.getState();
  state.player = "México";
  const france = state.countries.find((country) => country.name === "Francia");
  const portugal = state.countries.find((country) => country.name === "Portugal");
  france.treasury = 20;
  france.industry = 0;
  france.relations = Object.fromEntries(state.countries.filter((country) => country.name !== "Francia" && country.name !== "Portugal" && country.name !== "México").map((country) => [country.name, -100]));
  france.relations.Portugal = -10;
  portugal.relations.Francia = -10;
  const player = state.countries.find((country) => country.name === state.player);
  const playerTreasury = player.treasury;

  game.api.resolveTurn();

  assert.equal(france.treasury, 18);
  assert.equal(france.relations.Portugal, -12);
  assert.equal(portugal.relations.Francia, -12);
  assert.equal(player.treasury, Number((playerTreasury + player.industry / 18).toFixed(2)));
  assert.ok(france.diplomaticHistory.some((entry) => entry.action === "Propuesta de cooperación rechazada"));
  assert.ok(portugal.diplomaticHistory.some((entry) => entry.action === "Rechazó una propuesta de cooperación"));
});

test("el guardado conserva dependencias y perfil previo, y rechaza ciclos dañados", () => {
  const game = createGame();
  const state = game.api.getState();
  const target = state.countries.find((country) => country.name === "Colombia");
  target.ai = "diplomático";
  target.relations.Ecuador = 20;
  game.document.getElementById("dipTarget").value = "Colombia";
  game.document.getElementById("subjectType").value = "vassal";
  game.document.getElementById("subjectAction").onclick();

  assert.equal(game.api.restoreSavedState(JSON.stringify(game.api.getState())), true);
  const restored = game.api.getState();
  const restoredTarget = restored.countries.find((country) => country.name === "Colombia");
  assert.equal(restoredTarget.overlord, "Ecuador");
  assert.equal(restoredTarget.previousAi, "diplomático");

  const cyclicSave = {
    ...restored,
    countries: restored.countries.map((country) => ({
      ...country,
      overlord: country.name === "Ecuador" ? "Colombia" : country.name === "Colombia" ? "Ecuador" : null,
      subjectType: "vassal"
    }))
  };
  assert.equal(game.api.restoreSavedState(JSON.stringify(cyclicSave)), true);
  const safeCountries = game.api.getState().countries;
  for (const country of safeCountries) {
    if (country.overlord) {
      const overlord = safeCountries.find((candidate) => candidate.name === country.overlord);
      assert.notEqual(overlord.overlord, country.name);
    }
  }

  const previousState = game.api.getState();
  assert.equal(game.api.restoreSavedState("{invalid"), false);
  assert.equal(game.api.getState(), previousState);
});

test("el mapa distingue los países jugables de territorios sin simulación", () => {
  const game = createGame();
  const map = game.document.getElementById("worldmap");
  const click = map.listeners.get("click")[0];

  click({ target: { closest: () => ({ dataset: { country: "México" } }) } });
  assert.equal(game.api.getState().selected, "México");

  click({ target: { closest: () => ({ dataset: { country: "Territorio no catalogado" } }) } });
  assert.equal(game.api.getState().selected, "México");
  assert.match(game.document.getElementById("orderResult").textContent, /aún no está incluido/);
});

test("los guardados rápidos se pueden cargar y el HTML de guardados escapa contenido externo", () => {
  const game = createGame();
  const state = game.api.getState();
  const player = state.countries.find((country) => country.name === "Ecuador");

  game.document.getElementById("save").onclick();
  assert.ok(game.localStorage.getItem("historia-estrategica-slot-guardado-rapido"));
  player.treasury = 1;
  game.document.getElementById("load").onclick();
  assert.equal(game.api.getState().countries.find((country) => country.name === "Ecuador").treasury, 80);

  const hostile = '<img src=x onerror=alert(1)>';
  game.localStorage.setItem("historia-estrategica-slot-hostile", JSON.stringify({
    saveName: hostile,
    scenario: hostile,
    player: hostile,
    year: hostile,
    turn: hostile,
    savedAt: 0
  }));
  game.document.dispatchEvent(new Event("historia-saves-updated"));
  const cards = game.document.getElementById("menuSaves").innerHTML;
  assert.ok(cards.includes("&lt;img"));
  assert.ok(!cards.includes("<img"));
});

test("la configuración de campaña inicia el país, año y reglas elegidos", () => {
  const game = createGame();
  game.document.getElementById("setupDate").value = "1914";
  game.document.getElementById("setupCountry").value = "México";
  game.document.getElementById("setupDifficulty").value = "hard";
  game.document.getElementById("setupTurn").value = "quarter";
  game.document.getElementById("setupCampaignLength").value = "long";
  game.document.getElementById("setupRules").value = "historical";
  game.document.getElementById("setupStart").onclick();

  const state = game.api.getState();
  assert.equal(state.year, 1914);
  assert.equal(state.player, "México");
  assert.equal(state.difficulty, "hard");
  assert.equal(state.turnLength, "quarter");
  assert.equal(state.campaignLength, "long");
  assert.equal(state.countries.filter((country) => country.overlord).length, 0);
});


test("el HTML no contiene identificadores duplicados ni referencias inexistentes", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "hay identificadores HTML duplicados");

  const references = [
    ...gameScript.matchAll(/\$\(["']([^"']+)["']\)/g),
    ...gameScript.matchAll(/getElementById\(["']([^"']+)["']\)/g)
  ].map((match) => match[1]);

  for (const id of references) assert.ok(ids.includes(id), "falta el elemento #" + id);
});

test("los nombres y perfiles cargados se escapan antes de mostrarse como HTML", () => {
  const game = createGame();
  const hostile = '<img src=x onerror=alert(1)>';
  const state = game.api.getState();
  state.countries[0].name = hostile;
  state.countries[0].ai = hostile;
  state.player = hostile;
  state.selected = hostile;

  game.api.render();
  assert.ok(game.document.getElementById("selectedInfo").innerHTML.includes("&lt;img"));
  assert.ok(!game.document.getElementById("selectedInfo").innerHTML.includes("<img"));
  assert.ok(game.document.getElementById("countryInfo").innerHTML.includes("&lt;img"));

  game.api.openCampaignSetup("Campaña de prueba", 1836);
  const options = game.document.getElementById("setupCountry").innerHTML;
  assert.ok(options.includes("&lt;img"));
  assert.ok(!options.includes("<img"));
});


test("los guardados dañados no pueden introducir fechas, turnos o reglas inválidas", () => {
  const game = createGame();
  const saved = JSON.parse(JSON.stringify(game.api.getState()));
  saved.year = "no es un año";
  saved.month = -10;
  saved.turn = "NaN";
  saved.difficulty = "extreme";
  saved.turnLength = "week";
  saved.campaignLength = "unlimited";
  saved.rules = "unknown";
  saved.scenario = { unsafe: true };
  saved.events = [1, "evento válido", null];

  assert.equal(game.api.restoreSavedState(JSON.stringify(saved)), true);
  const restored = game.api.getState();
  assert.equal(restored.year, 1836);
  assert.equal(restored.month, 1);
  assert.equal(restored.turn, 1);
  assert.equal(restored.difficulty, "normal");
  assert.equal(restored.turnLength, "month");
  assert.equal(restored.campaignLength, "standard");
  assert.equal(restored.rules, "historical");
  assert.equal(restored.scenario, "Campaña");
  assert.equal(JSON.stringify(restored.events), JSON.stringify(["evento válido"]));
});

test("un guardado con nombres de países duplicados se rechaza sin alterar la partida", () => {
  const game = createGame();
  const previous = game.api.getState();
  const saved = JSON.parse(JSON.stringify(previous));
  saved.countries[1].name = saved.countries[0].name;

  assert.equal(game.api.restoreSavedState(JSON.stringify(saved)), false);
  assert.equal(game.api.getState(), previous);
});


test("los tres conjuntos de reglas de campaña cambian la simulación", () => {
  const outcomes = [];
  for (const rules of ["sandbox", "historical", "strict"]) {
    const game = createGame();
    const state = game.api.getState();
    state.rules = rules;
    const ecuador = state.countries.find((country) => country.name === "Ecuador");
    for (let turn = 0; turn < 12; turn++) game.api.resolveTurn();
    outcomes.push({ rules, treasury: ecuador.treasury, population: ecuador.population });
  }

  assert.ok(outcomes[0].treasury > outcomes[1].treasury);
  assert.ok(outcomes[1].treasury > outcomes[2].treasury);
  assert.ok(outcomes[0].population > outcomes[1].population);
  assert.ok(outcomes[1].population > outcomes[2].population);
});


test("las acciones económicas y diplomáticas no gastan tesoro cuando ya no pueden mejorar", () => {
  const game = createGame();
  const state = game.api.getState();
  const player = state.countries.find((country) => country.name === "Ecuador");
  const target = state.countries.find((country) => country.name === "Colombia");
  player.industry = 100;
  player.stability = 100;
  player.treasury = 100;
  player.relations.Colombia = 100;
  target.relations.Ecuador = 100;
  game.document.getElementById("dipTarget").value = "Colombia";

  const moneyBefore = player.treasury;
  game.document.getElementById("reform").onclick();
  game.document.getElementById("stability").onclick();
  game.document.getElementById("invest").onclick();
  game.document.getElementById("diplomacyAction").onclick();
  assert.equal(player.treasury, moneyBefore);

  for (const order of ["invertir industria", "aumentar estabilidad", "mejorar relaciones diplomáticas con Colombia"]) {
    game.document.getElementById("order").value = order;
    game.document.getElementById("issue").onclick();
  }
  assert.equal(player.treasury, moneyBefore);
});


test("las órdenes escritas ejecutan las tres acciones compatibles y respetan fondos", () => {
  const game = createGame();
  const state = game.api.getState();
  const player = state.countries.find((country) => country.name === "Ecuador");
  const target = state.countries.find((country) => country.name === "Colombia");
  player.treasury = 100;

  game.document.getElementById("order").value = "invertir en infraestructura";
  game.document.getElementById("issue").onclick();
  assert.equal(player.industry, 26);
  assert.equal(player.treasury, 85);

  game.document.getElementById("order").value = "mejorar relaciones diplomáticas con Colombia";
  game.document.getElementById("issue").onclick();
  assert.equal(player.relations.Colombia, 13);
  assert.equal(target.relations.Ecuador, 8);
  assert.equal(player.treasury, 80);

  game.document.getElementById("order").value = "mejorar estabilidad";
  game.document.getElementById("issue").onclick();
  assert.equal(player.stability, 72);
  assert.equal(player.treasury, 74);

  player.treasury = 4;
  game.document.getElementById("order").value = "invertir industria";
  game.document.getElementById("issue").onclick();
  assert.equal(player.treasury, 4);
  assert.match(game.document.getElementById("orderResult").textContent, /necesitas 15/);
});


test("las campañas largas aparecen en su sección de partidas", () => {
  const game = createGame();
  const saved = JSON.parse(JSON.stringify(game.api.getState()));
  saved.saveName = "Campaña extensa";
  saved.campaignLength = "long";
  saved.turn = 24;
  saved.savedAt = 1000;
  game.localStorage.setItem("historia-estrategica-slot-campana-extensa", JSON.stringify(saved));
  game.document.dispatchEvent(new Event("historia-saves-updated"));

  assert.match(game.document.getElementById("longSaves").innerHTML, /Campaña extensa/);
  assert.match(game.document.getElementById("continueSaves").innerHTML, /Campaña extensa/);
});


test("la IA nacional conserva objetivos y las últimas ocho decisiones", () => {
  const game = createGame();
  const state = game.api.getState();
  const ecuador = state.countries.find((country) => country.name === "Ecuador");
  state.player = "Colombia";
  state.selected = "Ecuador";
  ecuador.treasury = 1000;

  game.api.resolveTurn();
  assert.ok(ecuador.aiMemory.length >= 1);
  assert.ok(ecuador.aiMemory.some((entry) => /Priorizó el desarrollo industrial/.test(entry)));
  assert.match(game.document.getElementById("selectedInfo").innerHTML, /Desarrollo equilibrado/);
  assert.match(game.document.getElementById("selectedInfo").innerHTML, /Última decisión/);
  assert.match(game.document.getElementById("turnEventList").innerHTML, /Decisiones automáticas/);

  for (let turn = 0; turn < 11; turn++) game.api.resolveTurn();
  assert.equal(ecuador.aiMemory.length, 8);
  assert.match(game.document.getElementById("selectedInfo").innerHTML, /Historial reciente/);
  assert.equal((game.document.getElementById("selectedInfo").innerHTML.match(/<li>/g) || []).length, 3);

  assert.equal(game.api.restoreSavedState(JSON.stringify(game.api.getState())), true);
  const restored = game.api.getState().countries.find((country) => country.name === "Ecuador");
  assert.equal(restored.aiMemory.length, 8);
});
