/* ============================================================
   ECONOMY.JS — Fórmulas puras de balance. Sin tocar el DOM.
   ============================================================ */

function getCrop(id) {
  return CONFIG.crops.find((c) => c.id === id);
}

// Valor de cosecha de una parcela según su nivel (interpolación entre
// hitos de la tabla de evolución — GDD sección 14, "Nivelado de una parcela")
function valorDeNivel(cropId, nivel) {
  const crop = getCrop(cropId);
  const etapas = crop.evolucion;
  nivel = Math.min(nivel, 100);

  let inferior = etapas[0], superior = etapas[etapas.length - 1];
  for (let i = 0; i < etapas.length - 1; i++) {
    if (nivel >= etapas[i].nivel && nivel <= etapas[i + 1].nivel) {
      inferior = etapas[i];
      superior = etapas[i + 1];
      break;
    }
  }
  if (superior.nivel === inferior.nivel) return inferior.valor;
  const t = (nivel - inferior.nivel) / (superior.nivel - inferior.nivel);
  return Math.round(inferior.valor + (superior.valor - inferior.valor) * t);
}

// Costo de desbloquear un cultivo (GDD sección 14, reinterpretación del costo base)
function costoDesbloqueo(cropId) {
  return getCrop(cropId).costoBase;
}

// Bonus de prestigio: 10 × n^1.14 (GDD sección 8.3)
function bonusPrestigio(cantidadPrestigios) {
  if (cantidadPrestigios <= 0) return 0;
  return CONFIG.prestige.formulaBase * Math.pow(cantidadPrestigios, CONFIG.prestige.formulaExponent);
}

// TODO (próxima sesión): fórmula de dificultad de desbloqueo de mapas (GDD sección 3)
// TODO (próxima sesión): costo/obtención de gemas y precios del selector de bonus (GDD sección 8.5)
