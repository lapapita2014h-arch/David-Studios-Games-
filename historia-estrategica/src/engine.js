/**
 * Motor de simulación de Historia Estratégica.
 * Los valores iniciales son parámetros de juego ilustrativos, no datos históricos.
 */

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

export const BUILDINGS = {
  roads: { name: "Red de caminos", cost: 120, industry: 2 },
  port: { name: "Ampliación portuaria", cost: 180, industry: 1 },
  agriculture: { name: "Modernización agrícola", cost: 140, industry: 3 }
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

function requireFunds(state, cost) {
  if (state.countries[state.playerCountry].treasury < cost) {
    throw new Error("Fondos insuficientes.");
  }
}

function record(state, message) {
  state.log.unshift(`${state.year}: ${message}`);
  state.log = state.log.slice(0, 50);
}

export function build(state, projectId) {
  const project = BUILDINGS[projectId];
  if (!project) throw new Error("Proyecto de construcción desconocido.");
  const next = copy(state);
  requireFunds(next, project.cost);
  const country = next.countries[next.playerCountry];
  country.treasury -= project.cost;
  country.industry += project.industry;
  record(next, `se completó ${project.name}.`);
  return next;
}

export function reformEducation(state) {
  const next = copy(state);
  const country = next.countries[next.playerCountry];
  const cost = 100;
  requireFunds(next, cost);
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
  requireFunds(next, item.cost);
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
  if (!COUNTRIES[targetId] || targetId === state.playerCountry) throw new Error("País destinatario inválido.");
  if (!["friendship", "trade"].includes(proposal)) throw new Error("Propuesta diplomática inválida.");
  const next = copy(state);
  if (!next.relations[targetId]) next.relations[targetId] = { opinion: 0, status: "neutral" };
  next.relations[targetId].opinion = Math.min(100, next.relations[targetId].opinion + (proposal === "friendship" ? 10 : 5));
  next.relations[targetId].status = proposal === "friendship" ? "propuesta de amistad" : "propuesta comercial";
  record(next, `se envió una propuesta de ${proposal === "friendship" ? "amistad" : "comercio"} a ${COUNTRIES[targetId].name}; queda pendiente de respuesta.`);
  return next;
}

export function advanceYear(state) {
  const next = copy(state);
  const country = next.countries[next.playerCountry];
  next.year += 1;
  const tradeBonus = next.research.completed.includes("trade") ? 40 : 0;
  country.treasury += 90 + country.industry * 4 + tradeBonus;
  country.population += Math.max(1, Math.round(country.population * 0.01));
  country.stability = Math.max(0, country.stability - 1);
  record(next, "se aplicó el balance anual.");
  return next;
}

export function getPowerScore(country) {
  return country.treasury * 0.01 + country.population * 0.02 + country.industry * 2 + country.stability * 0.5;
}
