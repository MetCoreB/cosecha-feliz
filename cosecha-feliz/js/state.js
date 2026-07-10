/* ============================================================
   STATE.JS — Estado del juego y guardado (Firestore, GDD sección 12).
   ============================================================ */

function crearEstadoInicial() {
  return {
    coins: 0,
    gems: 0,
    totalEarned: 0,
    plots: Array.from({ length: CONFIG.plotCount }, () => ({
      crop: null,      // id del cultivo plantado, o null si está vacía
      harvests: 0,      // nivel de la parcela = cantidad de cosechas (GDD sección 14)
      readyAt: 0,        // timestamp desde el que está lista para cosechar
    })),
    pancha: {
      hunger: CONFIG.pancha.hungerMax,
    },
    prestigeCount: 0,
    dailyStreak: { day: 0, lastClaim: null },
    lastSeen: Date.now(),
  };
}

let state = crearEstadoInicial();

// TODO (próxima sesión): usar las funciones ya creadas en js/firebase-init.js:
//   - iniciarSesionGoogle()        → login opcional (GDD sección 12)
//   - guardarPartidaFirestore(state) → reemplaza/complementa el guardado local
//   - cargarPartidaFirestore()      → trae el guardado remoto si existe, comparar
//     contra el local por timestamp ("last save wins", GDD sección 14)
//
// async function guardarPartida() {
//   await guardarPartidaFirestore(state); // requiere haber llamado iniciarSesionGoogle() antes
// }
// async function cargarPartida() {
//   const remoto = await cargarPartidaFirestore();
//   if (remoto) state = remoto; // TODO: comparar timestamps si hay conflicto multi-dispositivo
// }
