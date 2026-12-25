/** Reglas de estabilidad política derivadas de las condiciones del periodo. */
export function calculateStabilityBalance(country, {
  months,
  stabilityPenaltyFactor = 1,
  treasuryNegative = false
} = {}) {
  if (!country || !Number.isFinite(country.food) || !Number.isFinite(country.stability) ||
      !Number.isFinite(months) || months <= 0 ||
      !Number.isFinite(stabilityPenaltyFactor) || stabilityPenaltyFactor < 0) {
    throw new Error("Parámetros de estabilidad inválidos.");
  }
  let stability = country.stability;
  let foodPenalty = 0;
  let foodRecovery = 0;
  if (country.food < 18) {
    const penalty = Math.max(1, Math.ceil(months / 3));
    foodPenalty = Math.ceil(penalty * stabilityPenaltyFactor);
    stability = Math.max(0, stability - foodPenalty);
  } else if (country.food > 45 && stability < 95) {
    foodRecovery = Math.floor(months / 6);
    stability = Math.min(100, stability + foodRecovery);
  }
  const treasuryPenalty = treasuryNegative ? 1 : 0;
  if (treasuryPenalty) stability = Math.max(0, stability - treasuryPenalty);
  return {
    country: { ...country, stability },
    report: { foodPenalty, foodRecovery, treasuryPenalty, change: stability - country.stability }
  };
}
