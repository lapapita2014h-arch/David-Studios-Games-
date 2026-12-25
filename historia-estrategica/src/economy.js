/**
 * Reglas económicas puras de Historia Estratégica.
 * Los parámetros son de simulación y no representan estadísticas históricas.
 */

export const BUILDINGS = Object.freeze({
  roads: Object.freeze({ name: "Red de caminos", cost: 120, industry: 2 }),
  port: Object.freeze({ name: "Ampliación portuaria", cost: 180, industry: 1 }),
  agriculture: Object.freeze({ name: "Modernización agrícola", cost: 140, industry: 3 })
});

export function constructProject(country, projectId) {
  const project = BUILDINGS[projectId];
  if (!project) throw new Error("Proyecto de construcción desconocido.");
  if (!country || !Number.isFinite(country.treasury) || country.treasury < project.cost) {
    throw new Error("Fondos insuficientes.");
  }
  return {
    ...country,
    treasury: country.treasury - project.cost,
    industry: country.industry + project.industry
  };
}

export function investInfrastructure(country, cost = 15, industryGain = 4, industryCap = 100) {
  if (!country || !Number.isFinite(country.treasury) || !Number.isFinite(country.industry) ||
      !Number.isFinite(cost) || cost < 0 || !Number.isFinite(industryGain) || industryGain <= 0 ||
      !Number.isFinite(industryCap) || industryCap < 0) {
    throw new Error("Parámetros de inversión inválidos.");
  }
  if (country.industry >= industryCap) throw new Error("La industria ya alcanzó el límite.");
  if (country.treasury < cost) throw new Error("Fondos insuficientes.");
  const gained = Math.min(industryGain, industryCap - country.industry);
  return { ...country, treasury: country.treasury - cost, industry: country.industry + gained };
}

export function calculateAnnualBalance(country, completedResearch = []) {
  if (!country || !Number.isFinite(country.treasury) || !Number.isFinite(country.industry) ||
      !Number.isFinite(country.population) || !Number.isFinite(country.stability)) {
    throw new Error("Estado económico inválido.");
  }
  const tradeBonus = completedResearch.includes("trade") ? 40 : 0;
  const income = 90 + country.industry * 4 + tradeBonus;
  const populationGrowth = Math.max(1, Math.round(country.population * 0.01));
  const nextCountry = {
    ...country,
    treasury: country.treasury + income,
    population: country.population + populationGrowth,
    stability: Math.max(0, country.stability - 1)
  };
  return {
    country: nextCountry,
    report: { income, tradeBonus, populationGrowth, stabilityChange: nextCountry.stability - country.stability }
  };
}

/**
 * Balance de un periodo de campaña v2. Mantiene la escala original de ingresos
 * (industria × meses / 18) para que la migración modular no altere partidas.
 */
export function calculateCampaignPeriodBalance(country, months = 1, incomeFactor = 1) {
  if (!country || !Number.isFinite(country.treasury) || !Number.isFinite(country.industry) ||
      !Number.isFinite(months) || months <= 0 || !Number.isFinite(incomeFactor) || incomeFactor < 0) {
    throw new Error("Parámetros de balance del periodo inválidos.");
  }
  const income = Math.max(0, Number((country.industry * (months / 18) * incomeFactor).toFixed(2)));
  const nextCountry = { ...country, treasury: Number((country.treasury + income).toFixed(2)) };
  return { country: nextCountry, report: { income, months, incomeFactor } };
}
