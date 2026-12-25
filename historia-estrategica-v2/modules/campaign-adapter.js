/**
 * Adaptador entre el motor modular y la estructura de la campaña v2.
 * Cada operación devuelve copias para evitar mutaciones parciales.
 */
import { investInfrastructure, calculateCampaignPeriodBalance } from "../src/economy.js";
import { createDiplomaticProposal } from "../src/diplomacy.js";
import { calculateFoodBalance } from "../src/food.js";
import { calculatePopulationGrowth } from "../src/population.js";
import { calculateStabilityBalance } from "../src/stability.js";

export function calculateCampaignFood(country, months, foodUseFactor) {
  return calculateFoodBalance(country, months, foodUseFactor);
}

export function calculateCampaignPopulation(country, months, growthFactor) {
  return calculatePopulationGrowth(country, months, growthFactor);
}

export function calculateCampaignStability(country, options) {
  return calculateStabilityBalance(country, options);
}

export function calculateCampaignPeriod(player, months, incomeFactor) {
  return calculateCampaignPeriodBalance(player, months, incomeFactor);
}

export function investCampaignInfrastructure(player) {
  const updated = investInfrastructure(player, 15, 4, 100);
  return {
    player: updated,
    message: "Inversión ejecutada: industria +" + (updated.industry - player.industry) + "; tesoro −15."
  };
}

export function proposeCampaignDiplomacy(player, target, proposal = "friendship") {
  if (!player || !target || player.name === target.name) {
    throw new Error("Selecciona otro país.");
  }
  const relationInput = {
    [target.name]: {
      opinion: Number.isFinite(player.relations?.[target.name]) ? player.relations[target.name] : 0,
      status: "neutral"
    }
  };
  const countries = {
    [player.name]: { name: player.name },
    [target.name]: { name: target.name }
  };
  const result = createDiplomaticProposal(
    relationInput,
    player.name,
    target.name,
    proposal,
    countries
  );
  const nextPlayer = {
    ...player,
    relations: { ...(player.relations || {}), [target.name]: result.relations[target.name].opinion }
  };
  const nextTarget = {
    ...target,
    relations: {
      ...(target.relations || {}),
      [player.name]: Math.min(100, (Number.isFinite(target.relations?.[player.name]) ? target.relations[player.name] : 0) + 3)
    }
  };
  return {
    player: nextPlayer,
    target: nextTarget,
    message: result.message + " La respuesta del otro gobierno queda pendiente."
  };
}

if (typeof window !== "undefined") {
  window.HistoryEconomyAdapter = Object.freeze({
    investCampaignInfrastructure,
    calculateCampaignPeriod,
    calculateCampaignFood,
    calculateCampaignPopulation,
    calculateCampaignStability,
    proposeCampaignDiplomacy
  });
}
