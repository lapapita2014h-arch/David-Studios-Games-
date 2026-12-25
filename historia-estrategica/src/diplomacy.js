/**
 * Reglas diplomáticas puras. Las propuestas son solicitudes pendientes,
 * no tratados aceptados ni cambios automáticos de soberanía.
 */

export function createDiplomaticProposal(relations, playerCountry, targetId, proposal, countries) {
  if (!countries || !countries[targetId] || targetId === playerCountry) {
    throw new Error("País destinatario inválido.");
  }
  if (!["friendship", "trade"].includes(proposal)) {
    throw new Error("Propuesta diplomática inválida.");
  }

  const nextRelations = structuredClone(relations || {});
  if (!nextRelations[targetId]) nextRelations[targetId] = { opinion: 0, status: "neutral" };
  const relation = nextRelations[targetId];
  const currentOpinion = Number.isFinite(relation.opinion) ? relation.opinion : 0;
  relation.opinion = Math.min(100, currentOpinion + (proposal === "friendship" ? 10 : 5));
  relation.status = proposal === "friendship" ? "propuesta de amistad" : "propuesta comercial";

  return {
    relations: nextRelations,
    message: `se envió una propuesta de ${proposal === "friendship" ? "amistad" : "comercio"} a ${countries[targetId].name}; queda pendiente de respuesta.`
  };
}
