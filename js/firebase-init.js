/* ============================================================
   FIREBASE-INIT.JS — Conexión real a Firebase (GDD sección 12).
   Google Sign-In → Firebase Auth → UID → Cloud Save (Firestore)

   PASO OBLIGATORIO ANTES DE USAR ESTO:
   Firebase Console → ícono de engranaje → Configuración del proyecto
   → "Tus apps" → agregar app Web (</>) → copiar el objeto de acá abajo
   y pegarlo reemplazando los valores de ejemplo.
   ============================================================ */

const firebaseConfig = {
  apiKey: "PEGAR_ACA",
  authDomain: "PEGAR_ACA.firebaseapp.com",
  projectId: "PEGAR_ACA",
  storageBucket: "PEGAR_ACA.appspot.com",
  messagingSenderId: "PEGAR_ACA",
  appId: "PEGAR_ACA",
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const googleProvider = new firebase.auth.GoogleAuthProvider();

let currentUid = null;

// ---- Login con Google (opcional al primer inicio, ver GDD sección 12) ----
async function iniciarSesionGoogle() {
  try {
    const result = await auth.signInWithPopup(googleProvider);
    currentUid = result.user.uid;
    return currentUid;
  } catch (e) {
    console.error("Error al iniciar sesión con Google:", e);
    return null;
  }
}

// ---- Guardado (last save wins por timestamp de servidor — GDD sección 14/12) ----
async function guardarPartidaFirestore(estadoActual) {
  if (!currentUid) return; // sin login todavía: el guardado queda solo local (state.js)
  try {
    await db.collection("users").doc(currentUid).set({
      ...estadoActual,
      lastSeenServer: firebase.firestore.FieldValue.serverTimestamp(),
    });
  } catch (e) {
    console.error("Error al guardar en Firestore:", e);
  }
}

// ---- Carga ----
async function cargarPartidaFirestore() {
  if (!currentUid) return null;
  try {
    const snap = await db.collection("users").doc(currentUid).get();
    return snap.exists ? snap.data() : null;
  } catch (e) {
    console.error("Error al cargar de Firestore:", e);
    return null;
  }
}

// TODO (próxima sesión con Claude Code): conectar estas 3 funciones desde
// state.js (guardarPartida/cargarPartida) según el flujo completo de la
// sección 12 del GDD, incluyendo el manejo de conflicto multi-dispositivo.
