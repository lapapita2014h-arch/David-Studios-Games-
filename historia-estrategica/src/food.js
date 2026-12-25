/** Reglas de reservas alimentarias para cada periodo de campaña. */
export function calculateFoodBalance(country, months, foodUseFactor = 1) {
  if (!country || !Number.isFinite(country.population) || !Number.isFinite(country.food) ||
      !Number.isFinite(country.industry) || !Number.isFinite(months) || months <= 0 ||
      !Number.isFinite(foodUseFactor) || foodUseFactor < 0) {
    throw new Error("Parámetros de alimentación inválidos.");
  }
  const foodNeed = Math.max(1, Math.round(country.population * months / 45 * foodUseFactor));
  const productionBonus = country.industry >= 35 ? 2 : 0;
  const food = Math.max(0, Math.min(100, country.food + productionBonus - foodNeed + 2));
  return {
    country: { ...country, food },
    report: { foodNeed, productionBonus, change: food - country.food, shortage: food < 18 }
  };
}
