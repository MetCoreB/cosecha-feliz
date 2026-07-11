/* ============================================================
   CONFIG.JS — Todo el contenido/balance del juego vive acá.
   Ver docs/game-design-doc.md para el razonamiento detrás de
   cada número (secciones 3, 4, 8 y 14).
   ============================================================ */

const CONFIG = {

  meta: {
    title: "Cosecha Feliz",
    currencyName: "monedas",
    gemName: "gemas",
  },

  // Cantidad fija de parcelas en la v1 (sección 14 del GDD)
  plotCount: 6,

  // Tasa de crecimiento de costo por nivel de parcela (sección 8.4 del GDD)
  costGrowthRate: 1.182,

  // Los 8 cultivos, en orden de desbloqueo (sección 14 / cadena de progresión)
  // costoBase = costo de desbloquear el cultivo como plantable (sección 14, reinterpretación)
  // unlockAt = total histórico ganado necesario para desbloquear
  // evolucion = hitos de la tabla del PDF (nivel → nombre de etapa → producción/venta)
  crops: [
    {
      id: "wheat",
      name: "Trigo",
      costoBase: 5,
      unlockAt: 0,
      evolucion: [
        { nivel: 1, etapa: "Semilla", valor: 1 },
        { nivel: 10, etapa: "Brote", valor: 2 },
        { nivel: 25, etapa: "Joven", valor: 5 },
        { nivel: 50, etapa: "Maduro", valor: 12 },
        { nivel: 75, etapa: "Dorado", valor: 30 },
        { nivel: 100, etapa: "Legendario", valor: 75 },
      ],
    },
    {
      id: "corn",
      name: "Maíz",
      costoBase: 75,
      unlockAt: 500,
      evolucion: [
        { nivel: 1, etapa: "Semilla", valor: 5 },
        { nivel: 10, etapa: "Brote", valor: 8 },
        { nivel: 25, etapa: "Joven", valor: 18 },
        { nivel: 50, etapa: "Maduro", valor: 45 },
        { nivel: 75, etapa: "Gigante", valor: 110 },
        { nivel: 100, etapa: "Legendario", valor: 260 },
      ],
    },
    {
      id: "tomato",
      name: "Tomate",
      costoBase: 900,
      unlockAt: 6000,
      evolucion: [
        { nivel: 1, etapa: "Semilla", valor: 30 },
        { nivel: 10, etapa: "Brote", valor: 45 },
        { nivel: 25, etapa: "Joven", valor: 90 },
        { nivel: 50, etapa: "Adulta", valor: 220 },
        { nivel: 75, etapa: "Premium", valor: 520 },
        { nivel: 100, etapa: "Legendario", valor: 1200 },
      ],
    },
    {
      id: "watermelon",
      name: "Sandía",
      costoBase: 12000,
      unlockAt: 20000,
      evolucion: [
        { nivel: 1, etapa: "Semilla", valor: 200 },
        { nivel: 10, etapa: "Brote", valor: 300 },
        { nivel: 25, etapa: "Joven", valor: 700 },
        { nivel: 50, etapa: "Campo", valor: 1800 },
        { nivel: 75, etapa: "Gigante", valor: 4200 },
        { nivel: 100, etapa: "Legendaria", valor: 9500 },
      ],
    },
    {
      id: "coffee",
      name: "Café",
      costoBase: 225000,
      unlockAt: 165000,
      evolucion: [
        { nivel: 1, etapa: "Arbusto", valor: 1500 },
        { nivel: 10, etapa: "Floración", valor: 2200 },
        { nivel: 25, etapa: "Cafetal", valor: 5000 },
        { nivel: 50, etapa: "Plantación", valor: 12000 },
        { nivel: 75, etapa: "Premium", valor: 28000 },
        { nivel: 100, etapa: "Legendario", valor: 65000 },
      ],
    },
    {
      id: "cacao",
      name: "Cacao",
      costoBase: 4320000,
      unlockAt: 2500000,
      evolucion: [
        { nivel: 1, etapa: "Joven", valor: 12000 },
        { nivel: 10, etapa: "Adulto", valor: 18000 },
        { nivel: 25, etapa: "Plantación", valor: 42000 },
        { nivel: 50, etapa: "Premium", valor: 95000 },
        { nivel: 75, etapa: "Dorado", valor: 230000 },
        { nivel: 100, etapa: "Legendario", valor: 520000 },
      ],
    },
    {
      id: "exoticflower",
      name: "Flores Exóticas",
      costoBase: 72000000,
      unlockAt: 37000000,
      evolucion: [
        { nivel: 1, etapa: "Brote", valor: 80000 },
        { nivel: 25, etapa: "Floración", valor: 250000 },
        { nivel: 50, etapa: "Jardín", valor: 650000 },
        { nivel: 75, etapa: "Imperial", valor: 1600000 },
        { nivel: 100, etapa: "Legendaria", valor: 4000000 },
      ],
    },
    {
      id: "magicplant",
      name: "Plantas Mágicas",
      costoBase: 1200000000,
      unlockAt: 500000000,
      evolucion: [
        { nivel: 1, etapa: "Arcana", valor: 500000 },
        { nivel: 25, etapa: "Encantada", valor: 1800000 },
        { nivel: 50, etapa: "Árbol", valor: 5500000 },
        { nivel: 75, etapa: "Bosque", valor: 14000000 },
        { nivel: 100, etapa: "Ancestral", valor: 35000000 },
      ],
    },
    // Cristales Vivientes queda documentado en el GDD pero se agrega
    // recién cuando haya un segundo mapa/expansión — no bloquea la v1.
  ],

  // Regrow time por cultivo (sección 8.4, "payback time" — en milisegundos)
  regrowMs: {
    wheat: 5000,
    corn: 15000,
    tomato: 30000,
    watermelon: 60000,
    coffee: 150000,
    cacao: 360000,
    exoticflower: 900000,
    magicplant: 2400000,
  },

  // Prestigio (sección 8.3 del GDD): Bonus% = 10 × n^1.14
  prestige: {
    formulaExponent: 1.14,
    formulaBase: 10,
  },

  // Streak de login diario (sección 8.7)
  dailyStreak: [
    { dia: 1, monedas: 50 },
    { dia: 2, monedas: 100 },
    { dia: 3, monedas: 150, gemas: 5 },
    { dia: 4, monedas: 250 },
    { dia: 5, monedas: 400 },
    { dia: 6, monedas: 600 },
    { dia: 7, monedas: 1000, gemas: 20 },
  ],

  // Mascota de auto-cosecha "Pancha" (sección 14 del GDD)
  pancha: {
    hungerMax: 100,
    hungerCostPerHarvest: 4,
    feedCost: 30,        // monedas
    feedRestore: 50,     // puntos de hambre
    autoHarvestIntervalMs: 2500,
  },

  // Publicidad (sección 5 y 8 del GDD)
  ads: {
    maxConsecutive: 3,
    cooldownMs: 5 * 60 * 1000,        // 5 min
    bannerReappearMs: 3 * 60 * 1000,  // 3 min
  },

  // Bonus flotante (sección 4 y 8 del GDD)
  floatingBonus: {
    appearEveryMs: 10 * 60 * 1000,   // cada 10 min
    durationMs: 5 * 60 * 1000,        // dura 5 min activo
    value: 10,                         // +10% (porcentual)
  },

  autosaveIntervalMs: 10000,
};
