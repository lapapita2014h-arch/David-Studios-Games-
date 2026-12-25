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
