import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame, build, reformEducation, startResearch, completeResearch,
  proposeDiplomacy, advanceYear, getPowerScore
} from "../src/engine.js";
import { calculateAnnualBalance, calculateCampaignPeriodBalance, constructProject, investInfrastructure } from "../src/economy.js";
import { createDiplomaticProposal } from "../src/diplomacy.js";
import { calculateFoodBalance } from "../src/food.js";
import { calculatePopulationGrowth } from "../src/population.js";
import { calculateStabilityBalance } from "../src/stability.js";

test("crea una campaña con país y año válidos", () => {
  const state = createGame("ECU", 1836);
  assert.equal(state.year, 1836);
  assert.equal(state.playerCountry, "ECU");
  assert.equal(state.countries.ECU.treasury, 1200);
});

test("rechaza países y años inválidos", () => {
  assert.throws(() => createGame("XXX"), /País inicial/);
  assert.throws(() => createGame("ECU", 0), /Año inicial/);
});

test("construir descuenta tesoro y aumenta industria sin mutar estado anterior", () => {
  const initial = createGame();
  const next = build(initial, "roads");
  assert.equal(next.countries.ECU.treasury, 1080);
  assert.equal(next.countries.ECU.industry, 14);
  assert.equal(initial.countries.ECU.treasury, 1200);
});

test("rechaza proyectos desconocidos y gastos sin fondos", () => {
  assert.throws(() => build(createGame(), "castillo"), /desconocido/);
  const poor = createGame();
  poor.countries.ECU.treasury = 10;
  assert.throws(() => build(poor, "port"), /Fondos insuficientes/);
});

test("la reforma educativa tiene un límite de estabilidad de 100", () => {
  const state = createGame();
  state.countries.ECU.stability = 99;
  const next = reformEducation(state);
  assert.equal(next.countries.ECU.stability, 100);
});

test("la investigación se inicia, se completa y no puede duplicarse", () => {
  let state = startResearch(createGame(), "basicIndustry");
  assert.equal(state.countries.ECU.treasury, 1020);
  assert.throws(() => startResearch(state, "basicIndustry"), /ya fue iniciada/);
  state = completeResearch(state, "basicIndustry");
  assert.equal(state.countries.ECU.industry, 15);
  assert.deepEqual(state.research.completed, ["basicIndustry"]);
});

test("la diplomacia valida el destinatario y registra propuestas pendientes", () => {
  const state = proposeDiplomacy(createGame(), "PER", "trade");
  assert.equal(state.relations.PER.opinion, 5);
  assert.equal(state.relations.PER.status, "propuesta comercial");
  assert.throws(() => proposeDiplomacy(state, "ECU"), /inválido/);
});

test("el cambio de año actualiza economía, población y estabilidad", () => {
  const state = createGame();
  const next = advanceYear(state);
  assert.equal(next.year, 1837);
  assert.equal(next.countries.ECU.treasury, 1338);
  assert.equal(next.countries.ECU.population, 707);
  assert.equal(next.countries.ECU.stability, 67);
});

test("la puntuación de poder devuelve un número", () => {
  assert.equal(typeof getPowerScore(createGame().countries.ECU), "number");
});


test("el módulo económico calcula ingresos y bonificación comercial sin mutar el país", () => {
  const country = { treasury: 100, industry: 10, population: 1000, stability: 50 };
  const normal = calculateAnnualBalance(country);
  const trade = calculateAnnualBalance(country, ["trade"]);
  assert.equal(normal.report.income, 130);
  assert.equal(trade.report.income, 170);
  assert.equal(trade.report.tradeBonus, 40);
  assert.equal(trade.country.population, 1010);
  assert.equal(trade.country.stability, 49);
  assert.equal(country.treasury, 100);
});

test("la construcción es una regla económica independiente y valida fondos", () => {
  const country = { treasury: 200, industry: 10 };
  const built = constructProject(country, "port");
  assert.equal(built.treasury, 20);
  assert.equal(built.industry, 11);
  assert.equal(country.treasury, 200);
  assert.throws(() => constructProject({ treasury: 20, industry: 1 }, "port"), /Fondos insuficientes/);
  assert.throws(() => constructProject(country, "unknown"), /desconocido/);
});

test("el módulo diplomático limita opinión y conserva la propuesta como pendiente", () => {
  const countries = { ECU: { name: "Ecuador" }, PER: { name: "Perú" } };
  const initial = { PER: { opinion: 96, status: "neutral" } };
  const result = createDiplomaticProposal(initial, "ECU", "PER", "friendship", countries);
  assert.equal(result.relations.PER.opinion, 100);
  assert.equal(result.relations.PER.status, "propuesta de amistad");
  assert.match(result.message, /pendiente de respuesta/);
  assert.equal(initial.PER.opinion, 96);
  assert.throws(() => createDiplomaticProposal(initial, "ECU", "ECU", "friendship", countries), /inválido/);
  assert.throws(() => createDiplomaticProposal(initial, "ECU", "PER", "alliance", countries), /inválida/);
});

test("el motor aplica el balance económico modular al completar investigación comercial", () => {
  let state = startResearch(createGame(), "trade");
  state = completeResearch(state, "trade");
  const before = state.countries.ECU.treasury;
  const next = advanceYear(state);
  assert.equal(next.countries.ECU.treasury - before, 90 + 12 * 4 + 40);
});


test("la inversión modular conserva límites y valida tesoro", () => {
  const country = { treasury: 20, industry: 98 };
  const updated = investInfrastructure(country);
  assert.equal(updated.treasury, 5);
  assert.equal(updated.industry, 100);
  assert.equal(country.treasury, 20);
  assert.throws(() => investInfrastructure({ treasury: 14, industry: 20 }), /Fondos insuficientes/);
  assert.throws(() => investInfrastructure({ treasury: 100, industry: 100 }), /límite/);
});

test("el balance modular por periodo conserva la escala económica de v2", () => {
  const country = { treasury: 80, industry: 26, population: 1000, stability: 70 };
  const monthly = calculateCampaignPeriodBalance(country, 1, 1);
  const annual = calculateCampaignPeriodBalance(country, 12, 1);
  const difficult = calculateCampaignPeriodBalance(country, 12, 0.72);
  assert.equal(monthly.report.income, 1.44);
  assert.equal(annual.report.income, 17.33);
  assert.equal(difficult.report.income, 12.48);
  assert.equal(annual.country.treasury, 97.33);
  assert.equal(country.treasury, 80);
});

test("el módulo de alimentación conserva las reglas de consumo y producción", () => {
  const country = { population: 1000, food: 50, industry: 40 };
  const result = calculateFoodBalance(country, 3, 1.2);
  assert.equal(result.report.foodNeed, 80);
  assert.equal(result.report.productionBonus, 2);
  assert.equal(result.country.food, 0);
  assert.equal(country.food, 50);
  assert.throws(() => calculateFoodBalance(country, 0, 1), /inválidos/);
});

test("el crecimiento demográfico depende de reservas y respeta seis decimales", () => {
  const country = { population: 1200, food: 30 };
  const fed = calculatePopulationGrowth(country, 12, 1.1);
  const shortage = calculatePopulationGrowth({ ...country, food: 10 }, 12, 1.1);
  assert.ok(Math.abs(fed.report.growth - 13.2) < 1e-9);
  assert.ok(Math.abs(shortage.report.growth - 4.62) < 1e-9);
  assert.equal(country.population, 1200);
});

test("la estabilidad aplica escasez, recuperación y déficit sin superar límites", () => {
  const shortage = calculateStabilityBalance({ food: 10, stability: 40 }, { months: 3, stabilityPenaltyFactor: 1.25 });
  const recovery = calculateStabilityBalance({ food: 60, stability: 94 }, { months: 12, stabilityPenaltyFactor: 1 });
  const deficit = calculateStabilityBalance({ food: 30, stability: 1 }, { months: 1, stabilityPenaltyFactor: 1, treasuryNegative: true });
  assert.equal(shortage.country.stability, 38);
  assert.equal(recovery.country.stability, 96);
  assert.equal(deficit.country.stability, 0);
});
