/** Reglas demográficas para el crecimiento de población por periodo. */
export function calculatePopulationGrowth(country, months, growthFactor = 1) {
  if (!country || !Number.isFinite(country.population) || !Number.isFinite(country.food) ||
      !Number.isFinite(months) || months <= 0 || !Number.isFinite(growthFactor) || growthFactor < 0) {
    throw new Error("Parámetros demográficos inválidos.");
  }
  const foodFactor = country.food >= 25 ? 1 : 0.35;
  const growth = country.population * (months / 1200) * foodFactor * growthFactor;
  const population = +(country.population + growth).toFixed(6);
  return { country: { ...country, population }, report: { growth, foodFactor, growthFactor } };
}
