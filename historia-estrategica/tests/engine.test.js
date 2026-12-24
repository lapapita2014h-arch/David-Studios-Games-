import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame, build, reformEducation, startResearch, completeResearch,
  proposeDiplomacy, advanceYear, getPowerScore
} from "../src/engine.js";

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
