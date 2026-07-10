# Cosecha Feliz — Contexto del proyecto para Claude Code

Este archivo se lee automáticamente al iniciar cualquier sesión de Claude Code en este proyecto. Contiene todo lo que Claude necesita saber sin que se lo tengas que re-explicar cada vez.

## Qué es este proyecto
Farm clicker/idle para mobile (Android primero), apuntando a audiencia mainstream LATAM. Cosecha manual al inicio, con desbloqueo de auto-cosecha (mascota "Pancha" con barra de hambre). Monetización con ads recompensados + IAP.

**La documentación completa de diseño y balance vive en `docs/game-design-doc.md` — es la fuente de verdad de toda mecánica, número de balance, y decisión de producto.** Ante cualquier duda de diseño/balance, consultar ese archivo antes de asumir o inventar un valor.

@docs/game-design-doc.md

## Stack técnico
- **Frontend**: HTML5 / CSS / JavaScript vanilla — sin framework (no React, no Vue). Decisión deliberada por velocidad y porque reutiliza el prototipo ya construido.
- **Empaquetado móvil**: Capacitor (Android primero, iOS después si aplica).
- **Backend/nube**: Firebase — Auth (Google Sign-In) + Firestore (guardado en la nube). Ver sección 12 del GDD.
- **Publicidad**: Google AdMob.
- **Sin localStorage/sessionStorage** para el guardado principal — el guardado real usa Firestore (ver sección 12 del GDD sobre multi-dispositivo y seguridad).

## Arquitectura del código (no romper este patrón)
El proyecto separa contenido de lógica en capas — **nunca mezclar números de balance dentro de la lógica**:

- `js/config.js` — **TODO el contenido y balance del juego vive acá**: cultivos, costos, producción, prestigio, bonus, textos. Si hay que cambiar un número de balance, se cambia acá, nunca hardcodeado en otro archivo.
- `js/state.js` — estado del juego, guardado/carga (Firestore), cálculo de ganancias offline.
- `js/economy.js` — fórmulas puras (costo de la próxima cosecha, producción, prestigio). Sin tocar el DOM.
- `js/ui.js` — todo lo que toca el DOM. No decide reglas de negocio, solo pinta lo que economy.js/state.js calculan.
- `js/icons.js` / capa de arte — traduce un ID de contenido (ej. `"icon-trigo-maduro"`) a lo que se dibuja. Placeholder por ahora (SVG/rects); reemplazable después sin tocar el resto (ver sección 20 del GDD).
- `js/main.js` — arranque, loop principal, conexión de eventos. Es el único lugar que "conecta todo".

Antes de escribir código nuevo: identificar en cuál de estas capas corresponde, no crear una capa nueva sin razón.

## Mecánica core (resumen — el detalle completo está en el GDD sección 14)
- 6 parcelas fijas. Cada una tiene un cultivo elegido por el jugador entre los desbloqueados.
- Nivel de parcela = cantidad de cosechas acumuladas (+1 nivel por cosecha, tope 100). Etapas visuales en los hitos 10/25/50/75/100, interpolación lineal entre hitos.
- Auto-cosecha (Pancha) consume una barra de hambre; sin comida, deja de trabajar y vuelve la cosecha manual.

## Convenciones de código
- Comentarios y nombres de variables/funciones **en español**, consistente con el resto del proyecto (`comprarGenerador`, `costoSiguiente`, etc. — aunque el concepto de "generador" está en transición al de "parcela", ver sección 14 del GDD).
- Sin dependencias externas salvo las ya decididas (Capacitor, Firebase SDK, AdMob SDK). Preguntar antes de sumar una librería nueva.
- Los archivos de balance (`config.js`) deben poder editarse sin tocar lógica — es el contrato de arquitectura del proyecto.

## Comandos de desarrollo
```bash
# Desarrollo local (navegador de PC) — la mayoría del trabajo diario
npx serve .                      # o la extensión Live Server de VS Code

# Probar en celular real por WiFi (misma red que la PC)
# abrir http://<IP-local-de-la-PC>:<puerto> desde el navegador del celular

# Cuando hace falta probar algo nativo (AdMob real, Firebase Auth, notificaciones)
npx cap sync
npx cap open android             # abre Android Studio
npx cap run android              # sync + deploy en un solo paso

# Build final para publicar
# generar AAB firmado desde Android Studio
```
Ver sección 21 del GDD para el detalle completo del flujo de testing.

## Qué NO hacer
- No inventar números de balance nuevos sin marcarlos como "valor de ejemplo, sujeto a balance" si no están en el GDD.
- No hardcodear textos/precios/duraciones fuera de `config.js`.
- No agregar sistemas del backlog (sección 15 del GDD: Investigación, Herramientas, Animales, Ruleta, Eventos especiales, etc.) sin que se pida explícitamente — están pospuestos a propósito para mantener acotada la v1.
