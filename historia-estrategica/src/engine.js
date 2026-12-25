/**
 * Coordinador del estado de campaña.
 * Las reglas de economía y diplomacia viven en módulos independientes.
 * Los valores iniciales son parámetros de juego ilustrativos, no datos históricos.
 */
import { BUILDINGS, constructProject, calculateAnnualBalance } from "./economy.js";
import { createDiplomaticProposal } from "./diplomacy.js";

export const COUNTRIES = {
  ECU: { name: "Ecuador", treasury: 1200, population: 700, stability: 68, industry: 12 },
  NGR: { name: "Nueva Granada", treasury: 1500, population: 1800, stability: 62, industry: 18 },
  PER: { name: "Perú", treasury: 1400, population: 1600, stability: 60, industry: 16 },
  BOL: { name: "Bolivia", treasury: 900, population: 900, stability: 55, industry: 9 },
  CHL: { name: "Chile", treasury: 1300, population: 1000, stability: 70, industry: 15 },
  ARG: { name: "Argentina", treasury: 1600, population: 1200, stability: 58, industry: 14 },
  BRA: { name: "Brasil", treasury: 2400, population: 5000, stability: 65, industry: 25 },
  FRA: { name: "Francia", treasury: 5000, population: 34000, stability: 72, industry: 70 },
  GBR: { name: "Reino Unido", treasury: 6000, population: 27000, stability: 75, industry: 85 }
};

export const RESEARCH = {
  basicIndustry: { name: "Técnicas industriales", cost: 180, description: "Mejora la productividad nacional." },
  publicEducation: { name: "Educación pública", cost: 160, description: "Fortalece la estabilidad social." },
  trade: { name: "Administración comercial", cost: 200, description: "Mejora los ingresos anuales." }
};

const copy = value => JSON.parse(JSON.stringify(value));

export function createGame(countryId = "ECU", startYear = 1836) {
  const country = COUNTRIES[countryId];
  if (!country) throw new Error("País inicial no disponible.");
  if (!Number.isInteger(startYear) || startYear < 1) throw new Error("Año inicial inválido.");

  const relations = {};
  for (const id of Object.keys(COUNTRIES)) {
    if (id !== countryId) relations[id] = { opinion: 0, status: "neutral" };
  }

  return {
    year: startYear,
    playerCountry: countryId,
    countries: { [countryId]: copy(country) },
    relations,
    research: { completed: [], progress: [] },
    log: [`${startYear}: comienza la campaña de ${country.name}.`]
  };
}

function record(state, message) {
  state.log.unshift(`${state.year}: ${message}`);
  state.log = state.log.slice(0, 50);
}

export function build(state, projectId) {
  const next = copy(state);
  const country = next.countries[next.playerCountry];
  const project = BUILDINGS[projectId];
  const updatedCountry = constructProject(country, projectId);
  next.countries[next.playerCountry] = updatedCountry;
  record(next, `se completó ${project.name}.`);
  return next;
}

export function reformEducation(state) {
  const next = copy(state);
  const country = next.countries[next.playerCountry];
  const cost = 100;
  if (country.treasury < cost) throw new Error("Fondos insuficientes.");
  country.treasury -= cost;
  country.stability = Math.min(100, country.stability + 4);
  record(next, "se aprobó una reforma educativa.");
  return next;
}

export function startResearch(state, researchId) {
  const item = RESEARCH[researchId];
  if (!item) throw new Error("Investigación desconocida.");
  if (state.research.completed.includes(researchId) || state.research.progress.includes(researchId)) {
    throw new Error("Esta investigación ya fue iniciada o completada.");
  }
  const next = copy(state);
  if (next.countries[next.playerCountry].treasury < item.cost) throw new Error("Fondos insuficientes.");
  next.countries[next.playerCountry].treasury -= item.cost;
  next.research.progress.push(researchId);
  record(next, `comenzó la investigación: ${item.name}.`);
  return next;
}

export function completeResearch(state, researchId) {
  if (!state.research.progress.includes(researchId)) throw new Error("La investigación no está en curso.");
  const next = copy(state);
  next.research.progress = next.research.progress.filter(id => id !== researchId);
  next.research.completed.push(researchId);
  const country = next.countries[next.playerCountry];
  if (researchId === "basicIndustry") country.industry += 3;
  if (researchId === "publicEducation") country.stability = Math.min(100, country.stability + 8);
  if (researchId === "trade") country.treasury += 100;
  record(next, `se completó la investigación: ${RESEARCH[researchId].name}.`);
  return next;
}

export function proposeDiplomacy(state, targetId, proposal = "friendship") {
  const next = copy(state);
  const result = createDiplomaticProposal(
    next.relations,
    next.playerCountry,
    targetId,
    proposal,
    COUNTRIES
  );
  next.relations = result.relations;
  record(next, result.message);
  return next;
}

export function advanceYear(state) {
  const next = copy(state);
  next.year += 1;
  const balance = calculateAnnualBalance(
    next.countries[next.playerCountry],
    next.research.completed
  );
  next.countries[next.playerCountry] = balance.country;
  record(next, "se aplicó el balance anual.");
  return next;
}

export function getPowerScore(country) {
  return country.treasury * 0.01 + country.population * 0.02 + country.industry * 2 + country.stability * 0.5;
}
