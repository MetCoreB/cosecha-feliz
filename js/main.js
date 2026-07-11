/* ============================================================
   MAIN.JS — Arranque del juego. Conecta config + economy + state
   con la escena de Phaser (ver docs/game-design-doc.md sección 17
   para por qué Phaser, y la preview de la conversación como base
   de la escena FarmScene).
   ============================================================ */

// TODO (próxima sesión):
// 1. Copiar la clase FarmScene de la preview de Phaser 4 a un archivo
//    js/scenes/FarmScene.js, pero reemplazando los datos hardcodeados
//    (CROP_VALUE, REGROW_MS) por lecturas reales de CONFIG + economy.js
//    (valorDeNivel(), CONFIG.regrowMs, etc.)
// 2. Conectar el HUD de la escena a `state` en vez de variables sueltas
//    de la escena (this.coins → state.coins, etc.)
// 3. Llamar a cargarPartida() antes de iniciar Phaser.Game, para que
//    el estado inicial de la escena sea el guardado real, no el default.

document.addEventListener("DOMContentLoaded", async () => {
  // await cargarPartida(); // (state.js)
  console.log("Cosecha Feliz — arrancando con estado:", state);

  // new Phaser.Game({ ... scene: FarmScene ... }) — ver preview de Phaser 4
});
