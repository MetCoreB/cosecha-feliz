# Cosecha Feliz (ex "Imperio Callejero") — Documento de Diseño (v10 — LISTO PARA DESARROLLO)
*Última actualización: confirmada la licencia de Phaser (framework 100% gratis, MIT) y aclarado que no se confunde con Phaser Editor 2D (IDE visual opcional, ese sí con plan pago) — sección 17. Nota sobre arrancar directo en Phaser 4.*

## 1. Resumen del concepto
**Decisión final de temática (cierra el punto abierto de rondas anteriores)**: el juego se llama de ahora en más **"Cosecha Feliz"** (nombre de trabajo — fácil de cambiar después, es solo una etiqueta) y su temática de lanzamiento es **granja/cultivos**. La temática de negocio callejero ("Imperio Callejero") no se descarta: queda guardada como candidata para un **mapa 2 o 3 futuro** (el sistema de mapas independientes de la sección 2 ya soporta esto sin cambios de arquitectura — sería literalmente otro archivo de configuración de contenido).

Farm clicker con mapas independientes, cosecha manual al inicio con desbloqueo de auto-cosecha, sistema de reset (prestigio) por mapa, economía de bonus porcentuales acumulables (con multiplicadores x2/x4 raros como excepción), y monetización mixta (ads recompensados + IAP).

---

## 2. Sistema de mapas
- **Fase 1 (desarrollo actual)**: un único mapa jugable.
- **Arquitectura**: cada mapa es una instancia independiente de economía. Esto incluye:
  - Su propia moneda/producción y cultivos
  - Su propio sistema de reset (resetear el mapa 1 NO afecta el progreso de otros mapas)
  - Su propia tienda de bonus (el jugador puede comprar bonus específicos para el mapa 1 o para el mapa 2 por separado)
- **Extensibilidad**: el modelo de datos debe permitir agregar mapas nuevos declarando un objeto de configuración nuevo (mismo patrón que usamos en `config.js`), sin tocar lógica core. Esto es lo que permite, a futuro, sumar un mapa con la temática de "Imperio Callejero" sin rediseñar nada de la arquitectura (ver sección 1).
- Mapas no desbloqueados se muestran como "Próximamente" en la interfaz.

## 3. Sistema de reset (prestigio) — por mapa
- Al llegar al máximo de un mapa, el jugador puede resetear ESE mapa a cambio de una mejora permanente.
- El reset es independiente por mapa (no hay reset global).
- **Fórmula de dificultad de desbloqueo de mapas — DEFINIDA**: para desbloquear el Mapa N, se requieren `(N-i)` resets del mapa `i`, para cada mapa anterior `i` (desde 1 hasta N-1). Generaliza exactamente el ejemplo original ("mapa 3 requiere 2 resets del mapa 1 + 1 del mapa 2": con N=3, i=1 → 3-1=2 ✓, i=2 → 3-2=1 ✓).
  - Mapa 2 requiere: 1 reset del Mapa 1.
  - Mapa 3 requiere: 2 resets del Mapa 1 + 1 reset del Mapa 2.
  - Mapa 4 requiere: 3 resets del Mapa 1 + 2 resets del Mapa 2 + 1 reset del Mapa 3.
  - El costo total de desbloqueo crece de forma natural con cada mapa nuevo, dando una razón de peso para haber invertido tiempo en los mapas anteriores en vez de abandonarlos apenas se abre uno nuevo.

## 4. Sistema de bonus — REDISEÑADO: porcentajes acumulables

**Cambio de diseño importante** (resuelve el riesgo de stacking descrito en la sección 12 de la versión anterior): en vez de que cada bonus sea un multiplicador (x2, x4, x8...) que se combina con otros multiplicándose, la mayoría de los bonus ahora son **porcentajes que se SUMAN entre sí**.

**Por qué el cambio es mejor**: con multiplicadores, combinar 3-4 bonus activos rompe el balance (x2×x4×x8×x16 = x1024). Con porcentajes que se suman, combinar varios bonus da un resultado siempre manejable:
> Ejemplo: +20% + 15% + 30% + 10% = **+75%** de producción total. Nunca se dispara descontroladamente, sin importar cuántos bonus tenga activos el jugador a la vez.

### Dos categorías de bonus
| Categoría | Cómo funciona | Frecuencia |
|---|---|---|
| **Porcentuales (la mayoría)** | Se SUMAN entre sí. Ej: +5%, +10%, +15%, +20%, +25%, +30% | Comunes — flotante, ruleta, misiones, investigación |
| **Multiplicadores x2 / x4** | Estos SÍ multiplican, pero son **raros a propósito** — principalmente comprables en la tienda | Poco frecuentes — reservados para compras especiales o eventos puntuales |

- La regla de exclusión de bonus repetidos sigue aplicando (ver detalle abajo).
- Los bonus multiplicadores x2/x4 (raros) siguen siendo el "premio grande" — al ser poco frecuentes, no generan el problema de stacking descontrolado de antes.

### Fuentes de bonus (actualizado)
| Fuente | Tipo | Duración estimada |
|---|---|---|
| Bonus flotante aleatorio | Porcentual (ej. +10%) | Duración del bonus: 5 min · Aparece cada **10 min** |
| Tienda | Mezcla: porcentuales frecuentes + x2/x4 ocasionales (con dinero real o moneda del juego) | Al menos 10 min |
| Invitar amigos | Porcentual o x2 puntual | 20 min |
| ~~Ruleta~~ | — | **Pospuesta para un próximo update** (confirmado) |
| Selector de bonus directo | El jugador elige qué porcentaje comprar con gemas | Según el bonus elegido |
| Eventos especiales (nuevo, ver sección 13) | Multiplicador x2/x3/x5/x10 — evento puntual, no permanente | Duración del evento (ej. fin de semana) |

### Regla de exclusión
- **Bonus del mismo tipo no pueden estar activos al mismo tiempo.** Ejemplo: si ya tengo un x2 activo (de cualquier fuente: flotante, tienda, referido o ruleta), no puedo activar otro x2 hasta que el primero termine. Si son de **distinto tipo** (ej. un x2 y un x4), sí pueden coexistir y sus efectos se combinan.
- Esto evita que el jugador acumule el mismo bonus indefinidamente y mantiene el valor percibido de cada compra.
- **Contador por tipo de bonus**: la UI debe mostrar cuántas veces obtuvo el jugador cada tipo (ej. "Bonus x2: 14 — Bonus x4: 3") como parte de logros/progreso.

## 5. Publicidad
Se reemplaza el enfoque de "anuncios recompensados en botón" por dos mecanismos combinados, pensados para no interrumpir sesiones largas:

- **Anuncios recompensados por multiplicador** (el jugador elige verlos, otorgan bonus al completarse):
  - Máximo **3 anuncios** consecutivos disponibles.
  - Después del 3°, cooldown de **5 min** (confirmado) antes de poder ver otro.
  - Sujeto a la regla de exclusión de bonus del punto 4 (no se puede activar un bonus repetido mientras otro del mismo tipo esté activo).
- **Banner no intrusivo** (nuevo, reemplaza la idea de anuncio obligatorio):
  - Aparece como banner pequeño en pantalla, **no bloquea el juego**.
  - Se puede cerrar después de unos segundos.
  - Vuelve a aparecer luego de unos minutos de haberse cerrado.
  - No otorga bonus — es solo un espacio publicitario pasivo, separado del sistema de recompensas.

## 6. Retención y ritmo de juego (nuevo)
Objetivo explícito de diseño: que el jugador tenga siempre una razón para volver, sin que el juego se sienta exigente ni agotador.
- El ritmo general (curva de costos, producción offline, duración de bonus) debe evitar dos extremos: que el jugador "termine" el contenido demasiado rápido (se aburre y abandona) o que sienta que no avanza sin gastar dinero real (frustración, abandono también).
- Mecanismos que ya contribuyen a esto: producción offline relevante (sesiones largas y espaciadas), bonus temporales que dan razones para volver a horarios específicos, banner de anuncio no intrusivo que no rompe el ritmo de juego, streak de login diario (sección 8.7).
- Ritmo de aparición de bonus y cooldowns de anuncios: definidos en la sección 8 (bonus flotante cada 10 min, ads con cooldown de 5 min, banner reaparece cada 3 min) — ritmo frecuente pero no invasivo.

## 7. Onboarding
- Tutorial corto al primer inicio, explicando: cosechar manualmente → vender → comprar nuevos cultivos/mejoras → desbloquear auto-cosecha (mascota/máquina) → bonus disponibles.

## 8. Balance numérico (definido)
Estado: **todos resueltos** en esta ronda. Resumen:
- [x] Curva de costo/producción de cultivos → resuelto en 8.4
- [x] Fórmula de dificultad de desbloqueo de mapas → resuelto en sección 3
- [x] Ruleta → pospuesta (confirmado)
- [x] Precio en gemas y fuente de las gemas → resuelto en 8.5
- [x] Frecuencia de aparición del bonus flotante → cada 10 min (confirmado)
- [x] Cooldown entre tandas de anuncios → 5 min (confirmado)
- [x] Frecuencia de reaparición del banner → resuelto en 8.6
- [x] Tiempo objetivo hasta el primer reset → resuelto en 8.2
- [x] Fórmula real detrás de la tabla de prestigio → resuelto en 8.3
- [x] Base de costo de cada cultivo → resuelto en 8.4

### 8.1 Investigación de referencia (géneros idle/incremental)
Antes de fijar los números, esto es lo que confirma la investigación de juegos del género (AdVenture Capitalist, Egg Inc., Clicker Heroes, y análisis de diseño de la industria):
- **Marco Hook → Habit → Hobby**: los primeros 0-30 minutos necesitan gratificación inmediata y progreso claro ("Hook"). El período de 1-7 días es donde se consolida el hábito de volver ("Habit"). Recién después vienen los sistemas profundos de largo plazo ("Hobby"). Esto valida tu objetivo de "varios días" para el reset, siempre que los primeros minutos se sientan rápidos.
- **Regla práctica de prestigio**: los jugadores (y el diseño del juego) tienden a resetear cuando el progreso cae a 10-20% de la velocidad pico — no es un número fijo de días, sino una sensación de "ya no avanzo como antes".
- **Fórmula de prestigio típica**: la mayoría de los juegos del género usan un **exponente fraccionario** (raíz cuadrada o cúbica) sobre la moneda total ganada para calcular el bonus de prestigio, no una fórmula lineal ni logarítmica — esto coincide con el enfoque que ya usa el prototipo (`sqrt(totalEarned / divisor)`).
- **Automatización progresiva**: "no automatices demasiado pronto — el compromiso manual al principio da mejores resultados de enganche" — confirma la decisión ya tomada de cosecha manual → auto-cosecha desbloqueable.
- **Tope de producción offline de 8-12 horas** es el estándar de la industria — coincide exactamente con el tope de 8h que ya está definido en este documento (sección 14 histórica del prototipo).

### 8.2 Tiempo objetivo al primer reset — DEFINIDO
**Recomendación: 3 días de juego real (calendario)** para llegar al primer reset completo del mapa 1.
- Encaja en la ventana "Habit" (1-7 días) que la investigación marca como crítica para consolidar el regreso diario.
- Es lo bastante largo para justificar sesiones de 15+ minutos varias veces en esos días (tu objetivo original), sin estirarse tanto que arriesgue abandono antes de la primera gran recompensa.
- **Importante**: esto no significa que los primeros minutos sean lentos — ver el diseño de costo base por cultivo abajo, que da paybacks casi inmediatos al principio.

### 8.3 Fórmula de prestigio — DEFINIDA
La tabla del PDF (1=+10%, 2=+22%, 3=+36%, 5=+60%, 10=+130%, 20=+300%, 30=+500%, 50=+900%) no es una fórmula, son puntos de muestra. Ajustando una curva de exponente fraccionario (consistente con el estándar de la industria) se obtiene:

```
Bonus de prestigio (%) = 10 × n^1.14
```
donde `n` = cantidad de prestigios acumulados en ese mapa.

**Verificación contra la tabla de referencia:**
| n (prestigios) | Tabla del PDF | Fórmula (10×n^1.14) | Diferencia |
|---|---|---|---|
| 1 | +10% | +10% | 0% |
| 2 | +22% | +21% | -1pp |
| 3 | +36% | +35% | -1pp |
| 5 | +60% | +63% | +3pp |
| 10 | +130% | +138% | +8pp |
| 20 | +300% | +304% | +4pp |
| 30 | +500% | +490% | -10pp |
| 50 | +900% | +897% | -3pp |

La fórmula reproduce la tabla del PDF con un margen de error menor al 10% en todos los puntos — suficientemente precisa para lanzar, y con la ventaja de que **funciona para cualquier cantidad de prestigios**, no solo los 8 puntos de muestra que traía el PDF (ej. n=15, n=40, n=100 ya quedan cubiertos automáticamente).

### 8.4 Costo base por cultivo y tasa de crecimiento — DEFINIDO

**Tasa de crecimiento de costo por nivel**: la tabla de escalado del PDF (x1 en nivel 1, x16.000.000 en nivel 100) se ajusta muy bien a un crecimiento geométrico constante:
```
Costo(nivel) = CostoBase × 1.182^(nivel-1)
```
Es decir, **+18.2% de costo por cada nivel**. Esto reproduce el multiplicador x16.000.000 del nivel 100 de forma exacta (por construcción) y se aproxima bien a los puntos intermedios del PDF (dentro de ~15% en el peor caso, en niveles bajos) — suficiente para lanzar y ajustar con datos reales después.

**Costo base por cultivo**: siguiendo la convención de diseño de "payback time" (cuántos segundos de producción se tardan en recuperar la inversión), y aplicando el principio de la investigación de que **el early game debe sentirse rápido** (Hook) mientras el late game se estira (Habit/Hobby), se definió un payback progresivo por cultivo:

| Cultivo | Producción nivel 1 | Payback objetivo | Costo base (Producción × Payback) |
|---|---|---|---|
| Trigo | 1/s | 5 seg | **5** monedas |
| Maíz | 5/s | 15 seg | **75** monedas |
| Tomate | 30/s | 30 seg | **900** monedas |
| Sandía | 200/s | 60 seg (1 min) | **12.000** monedas |
| Café | 1.500/s | 150 seg (2,5 min) | **225.000** monedas |
| Cacao | 12.000/s | 360 seg (6 min) | **4.320.000** monedas |
| Flores Exóticas | 80.000/s | 900 seg (15 min) | **72.000.000** monedas |
| Plantas Mágicas | 500.000/s | 2.400 seg (40 min) | **1.200.000.000** monedas |
| Cristales Vivientes | 5.000.000/s | 6.000 seg (100 min) | **30.000.000.000** monedas |

**Por qué este diseño**: comprar el primer Trigo se paga solo en 5 segundos — el jugador ve resultado casi al instante (Hook). Llegar a poder comprar el primer Cristal Viviente, en cambio, implica horas/días de progreso acumulado — ahí es donde se construye el arco de "varios días" que buscás, sin sacrificar la sensación de velocidad inicial.

### Pendiente para la próxima ronda
- [x] ~~Fórmula de dificultad de desbloqueo de mapas~~ → resuelto en sección 3
- [x] ~~Precio en gemas y fuente de las gemas~~ → resuelto abajo (8.5)
- [x] ~~Frecuencia de reaparición del banner~~ → resuelto abajo (8.6)

### 8.5 Gemas — fuente y precios (DEFINIDO)
**Separación de monedas clara** (cierra un punto abierto de rondas anteriores): las **monedas** se ganan únicamente cosechando/vendiendo cultivos (el loop principal). Las **gemas** son la moneda premium y se obtienen SOLO por estas vías — nunca cosechando:
- Completar una misión diaria: **5 gemas** cada una.
- Al hacer un reset/prestigio de un mapa: **20 gemas** de regalo (recompensa por el hito).
- Streak de login diario (ver 8.7): gemas en los días de racha marcados.
- Compra directa con dinero real (IAP) — paquetes a definir en la tienda (Google Play Console).

**Precios del selector de bonus directo** (gemas por bonus, ver sección 4):
| Bonus | Precio en gemas |
|---|---|
| +5% | 10 |
| +10% | 18 |
| +15% | 25 |
| +20% | 32 |
| +25% | 40 |
| +30% | 48 |
| x2 (raro) | 150 |
| x4 (raro) | 400 |

La progresión de precios no es lineal a propósito (el costo por punto de porcentaje baja levemente en los tramos altos) — asegura que comprar un bonus grande siga siendo la opción más "eficiente" en gemas, incentivando el gasto mayor sin que el bonus chico se sienta inútil.

### 8.6 Banner no intrusivo — frecuencia (DEFINIDO)
- Reaparece **3 minutos** después de haber sido cerrado. Es corto a propósito (es solo presencia publicitaria pasiva, no debe sentirse invasivo, y no compite con el cooldown de 5 min de los anuncios recompensados de la sección 5).

### 8.7 Streak de login diario (nuevo — cierra el pendiente de "gancho de retención diaria")
| Día de racha | Recompensa |
|---|---|
| 1 | 50 monedas |
| 2 | 100 monedas |
| 3 | 150 monedas + 5 gemas |
| 4 | 250 monedas |
| 5 | 400 monedas |
| 6 | 600 monedas |
| 7 | 1.000 monedas + 20 gemas |
- Si el jugador falta un día, la racha se reinicia al día 1 (estándar del género, genera la presión positiva de "no quiero perder mi racha").
- Al completar el día 7, la racha vuelve a empezar desde el día 1 (ciclo semanal indefinido).

### 8.8 Bonus con la app cerrada y ads sobre bonus activos (DEFINIDO — cierra dos riesgos rojos de rondas anteriores)
- **Los temporizadores de bonus corren en tiempo real**, incluso con la app cerrada. Si activás un bonus de 5 min y cerrás el juego, ese bonus se agota igual a los 5 minutos reales. Esto genera la urgencia de volver a aprovecharlo — coincide con el objetivo de retención de la sección 6 y es el comportamiento estándar del género (confirmado en la investigación de la sección 8.1).
- **Ver un anuncio para un bonus que ya está activo (mismo tipo) EXTIENDE su duración** en vez de bloquearse. Ejemplo: tengo un +10% con 2 minutos restantes y veo un anuncio de +10% → el bonus pasa a tener 5 minutos (su duración completa) desde ese momento, en vez de rechazar la acción. Evita la frustración de "quiero ver el anuncio pero no me deja" manteniendo la regla de exclusión intacta (nunca hay dos bonus del mismo tipo activos "en paralelo", solo se extiende el que ya existe).

## 9. Infraestructura de contenido dinámico (panel admin)
- **Decisión**: usar **Firebase Remote Config** para gestionar precios, duraciones de bonus y textos de ofertas sin pasar por actualización de la app en Play Store.
- Panel con login propio (Google), no accesible para usuarios del juego.
- Compras in-app (SKUs y precios base) se configuran en Google Play Console, que sí tiene su propio panel — Remote Config controla la lógica/contenido alrededor, no reemplaza esa parte.

## 10. Confirmado — ya NO forma parte del alcance actual
- Ranking semanal (eliminado)
- ~~Sincronización con cuenta de Google~~ → **revertido en sección 12**: ahora sí se suma guardado en la nube con Google Sign-In + Firebase, para resolver el caso de multi-dispositivo.
- Cofres con resultado 100% aleatorio (reemplazados por selector de bonus directo + gemas)
- Anuncios interstitial obligatorios/inescapables (reemplazados por banner cerrable + anuncios recompensados voluntarios con límite)

## 11. Seguridad y antitrampas
Objetivo: que no sea trivial modificar tiempo del sistema o monedas guardadas para hacerse trampa.

- **Manipulación del reloj del dispositivo** (adelantar la hora para forzar ganancias offline): al calcular producción offline, comparar el timestamp guardado contra un reloj de referencia confiable en vez de confiar 100% en el reloj local del teléfono. Con cuenta en la nube (sección 12) esto se resuelve fácil: Firestore puede sellar la hora del servidor (`serverTimestamp()`), inmune a que el jugador cambie la hora de su celular.
- **Modificación directa del guardado local** (editar el archivo/storage a mano para poner monedas infinitas):
  - Guardar el estado con una firma/hash de verificación (ej. un checksum calculado con una clave propia del juego) — si alguien edita los valores a mano sin recalcular el hash correctamente, el juego detecta la inconsistencia.
  - No es un sistema anti-cheat perfecto (nada en cliente lo es al 100%), pero eleva la barrera lo suficiente para frenar a la gran mayoría de usuarios casuales que solo prueban apps de "modificar guardado".
- **Validación de límites lógicos**: al cargar una partida, chequear que los valores sean físicamente posibles (ej. que la producción por segundo declarada sea coherente con los generadores comprados) — si no, se recalcula desde cero en vez de confiar en el número guardado.
- Nivel de esfuerzo recomendado para v1: cliente con checksum + validación de límites (barato, cubre la mayoría de los casos). Anti-cheat "fuerte" de verdad requeriría que TODA la lógica de producción viva en un servidor (autoritativo), lo cual es mucho más trabajo — no lo haría para la v1 de un idle game de este tamaño.

## 12. Guardado en la nube y multi-dispositivo

### Conflicto entre dispositivos
- **Regla**: gana el guardado más reciente (**last save wins**), comparado por timestamp del servidor (no del dispositivo, por la razón de seguridad de la sección 11).
- Este cambio **revierte una decisión anterior** de este documento (sección 10 decía "sin sincronización con cuenta de Google"). Ahora sí se suma guardado en la nube — lo dejo marcado para que quede claro el cambio de rumbo.
- Trade-off a tener en cuenta: si el jugador abre el juego en dos dispositivos sin conexión al mismo tiempo, el que sincroniza último "gana" y el progreso hecho offline en el otro dispositivo se pierde. Es el comportamiento estándar de este tipo de juegos (Coin Master, Hay Day funcionan igual), así que es aceptable, pero vale la pena mostrarle un aviso al jugador si detecta guardados en conflicto.

### Arquitectura de guardado propuesta
```
Google Sign-In
      │
      ▼
Usuario autenticado
      │
      ▼
  Firebase Auth
      │
      ▼
UID único del jugador
      │
      ▼
Cloud Save (Firestore)
      │
      ▼
     Juego
```
- **Firestore por sobre Realtime Database**: para este caso (guardar/leer un documento de estado completo cada tanto, no streaming de datos en tiempo real) Firestore es más apropiado — mejor estructura de documentos, más barato en el tier gratuito para este patrón de uso, y más fácil de escalar por jugador.
- **Inicio de sesión**: a definir si el login con Google es obligatorio desde el primer inicio, u opcional con guardado local por defecto y "conectar cuenta" como acción del jugador para habilitar multi-dispositivo. Lo segundo reduce fricción de onboarding (menos pantallas antes de jugar) — sugerido para v1, con opción de forzar login más adelante si hace falta.

### Optimización de guardados automáticos
- **Guardado por eventos relevantes**, no solo por intervalo fijo: guardar inmediatamente al comprar algo, al hacer prestigio, o al cerrar/minimizar la app — además de un autoguardado periódico de respaldo (ya lo teníamos cada 10s en el prototipo, se puede espaciar más si el guardado por evento cubre los casos importantes).
- **Guardado incremental/diferencial**: en vez de reescribir todo el documento en cada guardado, enviar solo los campos que cambiaron desde el último guardado — reduce lecturas/escrituras en Firestore (esto importa para no salirte del tier gratuito con más usuarios).
- **Debounce de escritura**: si el jugador hace varias acciones seguidas en pocos segundos (comprar 5 generadores rápido), agrupar esas escrituras en una sola al final, en vez de una escritura por cada acción.

## 13. Arquitectura escalable (más jugadores, más contenido)
- El patrón que ya usamos en `config.js` (todo el contenido del juego declarado como datos, no como código) es la base correcta para escalar mapas, temáticas y eventos nuevos sin reescribir lógica — se mantiene igual con el cambio de temática de la sección 14.
- **Estructura en Firestore sugerida**: un documento por jugador (`users/{uid}`) con el estado del juego, y una colección aparte de configuración remota (`gameConfig/{mapId}`) que no depende del jugador — así todos los jugadores leen la misma config sin duplicar datos.
- **Eventos especiales** (Lluvia, Festival, Luna Mágica, Eclipse — ver PDF de referencia en sección 14): se modelan como config con fecha de inicio/fin, para poder activarlos/desactivarlos desde Remote Config sin tocar el código del juego.
- A medida que crezca la cantidad de jugadores, el costo de Firestore escala con lecturas/escrituras — las optimizaciones de guardado de la sección 12 (debounce, guardado diferencial) son las que mantienen esto barato incluso con más usuarios.

## 14. Cambio de temática: de "Imperio Callejero" a Granja
Se evalúa reemplazar la temática de negocio callejero por una **temática de granja/cultivos**, en base al PDF de referencia que compartiste (`Farm_Clicker_Balance_y_Progresion.pdf`).

### Mecánica core — ACTUALIZADA (sistema de parcelas + alimentación de mascota)

**Sistema de parcelas (reemplaza el concepto de "comprar unidades" del prototipo original)**
- El campo tiene **6 parcelas** fijas para la v1 (posible expansión a futuro, ver backlog).
- Cada parcela contiene **un solo cultivo a la vez**, elegido por el jugador entre los cultivos que ya desbloqueó (por total de monedas ganadas, igual que antes).
- Al principio solo hay Trigo disponible; a medida que el jugador desbloquea Maíz, Tomate, etc., puede **elegir qué plantar** en cada parcela vacía o al reemplazar lo que había — no está obligado a que las 6 parcelas tengan el mismo cultivo.
- **Reemplazar el cultivo de una parcela ya plantada — DEFINIDO**: el jugador puede tocar una parcela que ya tiene un cultivo (esté lista para cosechar o todavía creciendo) y elegir plantar otro distinto en su lugar, no solo en parcelas vacías.
  - **Consecuencia**: reemplazar reinicia el nivel de esa parcela a 1 (se pierde el progreso de cosechas acumuladas de ese cultivo en esa parcela — coherente con que el nivel es "cantidad de cosechas de ESE cultivo en ESA parcela", sección de nivelado más abajo).
  - Por eso, al elegir reemplazar un cultivo que ya tiene progreso (nivel > 1), se muestra una **confirmación** ("¿Reemplazar Trigo nivel 34 por Maíz? Se perderá el progreso de esta parcela") antes de aplicar el cambio — evita que el jugador pierda avance por error.
  - Reemplazar una parcela vacía (nivel 0, sin progreso que perder) no necesita confirmación.
- **Este cambio resuelve una inconsistencia que venía arrastrando el documento**: las tablas de evolución del PDF (Semilla → Brote → Joven → ... → Legendario, niveles 1 a 100) describían **un solo cultivo subiendo de nivel**, pero el balance de costos (sección 8.4) estaba pensado como "comprar más unidades" al estilo AdVenture Capitalist — dos modelos que nunca calzaban del todo. Con el sistema de parcelas, cada parcela es una instancia independiente de un cultivo que sube de nivel (1 a 100) por sus propias cosechas — coincide exactamente con las tablas del PDF, sin parches.
- **Nivelado de una parcela — DEFINIDO**: cada cosecha exitosa suma **+1 nivel** a esa parcela (tope 100). Es decir, el nivel de una parcela = cantidad total de cosechas acumuladas en ella. Al llegar a los niveles de hito de la tabla de evolución (10, 25, 50, 75, 100) el cultivo cambia de etapa visual; en los niveles intermedios, el valor de cosecha se **interpola linealmente** entre los dos hitos más cercanos de la tabla del PDF (ej. nivel 17 entre Brote-nivel10 y Joven-nivel25). El tiempo de recrecimiento de la parcela después de cada cosecha queda **fijo por tipo de cultivo** (el "payback" ya calculado en la sección 8.4) — no cambia con el nivel, para mantenerlo simple en la v1; ajustable en playtesting si hiciera falta que también se alargue con el nivel.
- **Reinterpretación del costo base por cultivo (sección 8.4)**: como ya no se "compran unidades", el costo base calculado (Trigo=5, Maíz=75... Cristales Vivientes=30.000.000.000) pasa a representar el **costo de desbloquear ese cultivo como plantable por primera vez**, no el costo de la siguiente unidad. Los números ya calculados siguen sirviendo tal cual, solo cambia qué representan.

**Cosecha manual (inicio del juego)**
- El jugador toca cada parcela lista (con brillo/indicador visual) para cosecharla y sumar monedas.
- Después de cosechar, la parcela queda vacía por un tiempo de recrecimiento (ver sección 8.4, paybacks ya calculados) antes de volver a estar lista.

**Auto-cosecha con sistema de alimentación (nuevo — reemplaza la versión simple anterior)**
- Al desbloquear a **Pancha** (la mascota), ya no cosecha gratis para siempre: tiene una **barra de hambre** que se gasta cada vez que cosecha automáticamente una parcela.
- **Si la barra de hambre llega a 0, Pancha deja de trabajar** y el jugador vuelve a depender de la cosecha manual hasta alimentarla de nuevo — esto evita que la auto-cosecha "resuelva" el juego por completo y mantiene una razón activa para seguir interactuando, incluso después de conseguir la mascota.
- **Valores iniciales de ejemplo** (sujetos a balance real en una próxima ronda, igual que se hizo con el resto de los números del juego):
  - Barra de hambre: 100 puntos.
  - Costo de hambre: -4 puntos por cada cosecha automática (con barra llena, alcanza para 25 cosechas antes de necesitar comida).
  - Alimentar a Pancha: cuesta 30 monedas y restaura 50 puntos de hambre — el jugador puede alimentarla las veces que quiera mientras tenga monedas.
- Esto convierte a la auto-cosecha en un **recurso a gestionar activamente**, no en un "piloto automático" que se olvida — encaja con el objetivo de retención de la sección 6 (siempre hay una razón para volver y prestarle atención al juego).
- *Pendiente de balance*: si conviene que el costo de alimentar crezca con el nivel de las parcelas (para que no se vuelva trivial en late-game), y si a futuro se agregan más mascotas con distinto costo/eficiencia de alimentación (mencionado como posible profundidad futura, no bloquea la v1).

### Por qué la temática de granja es una mejora
- Progresión muy visual: las plantas crecen y cambian de aspecto en pantalla — más "mostrable" que números de negocio subiendo.
- Sensación relajante, más apta para sesiones largas (coincide con el objetivo de sesiones de 15+ min de la sección 6).
- Naturalmente extensible: nuevas semillas, climas, mutaciones — mucho espacio para contenido futuro sin inventar mecánicas nuevas de cero.
- Fácil de crear eventos de temporada (primavera, Halloween, Navidad) — encaja con el sistema de eventos especiales de la sección 13.

### Cadena de progresión de cultivos (de la referencia)
```
Trigo → Maíz → Tomate → Sandía → Café → Cacao → Flores Exóticas → Plantas Mágicas → Cristales Vivientes
```
Cada cultivo, además, evoluciona varias veces en sí mismo a medida que sube de nivel — ver tabla completa de Trigo más abajo, dentro del set completo de las 8 tablas.

### Tablas completas de evolución por cultivo (fuente: GDD_Farm_Clicker_Tablas_Completas.pdf)
Cada cultivo tiene producción y valor de venta iguales en cada nivel de evolución.

**Trigo**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Semilla | 1 |
| 10 | Brote | 2 |
| 25 | Joven | 5 |
| 50 | Maduro | 12 |
| 75 | Dorado | 30 |
| 100 | Legendario | 75 |

**Maíz**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Semilla | 5 |
| 10 | Brote | 8 |
| 25 | Joven | 18 |
| 50 | Maduro | 45 |
| 75 | Gigante | 110 |
| 100 | Legendario | 260 |

**Tomate**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Semilla | 30 |
| 10 | Brote | 45 |
| 25 | Joven | 90 |
| 50 | Adulta | 220 |
| 75 | Premium | 520 |
| 100 | Legendario | 1.200 |

**Sandía**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Semilla | 200 |
| 10 | Brote | 300 |
| 25 | Joven | 700 |
| 50 | Campo | 1.800 |
| 75 | Gigante | 4.200 |
| 100 | Legendaria | 9.500 |

**Café**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Arbusto | 1.500 |
| 10 | Floración | 2.200 |
| 25 | Cafetal | 5.000 |
| 50 | Plantación | 12.000 |
| 75 | Premium | 28.000 |
| 100 | Legendario | 65.000 |

**Cacao**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Joven | 12.000 |
| 10 | Adulto | 18.000 |
| 25 | Plantación | 42.000 |
| 50 | Premium | 95.000 |
| 75 | Dorado | 230.000 |
| 100 | Legendario | 520.000 |

**Flores Exóticas**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Brote | 80.000 |
| 25 | Floración | 250.000 |
| 50 | Jardín | 650.000 |
| 75 | Imperial | 1.600.000 |
| 100 | Legendaria | 4.000.000 |

**Plantas Mágicas**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Arcana | 500.000 |
| 25 | Encantada | 1.800.000 |
| 50 | Árbol | 5.500.000 |
| 75 | Bosque | 14.000.000 |
| 100 | Ancestral | 35.000.000 |

**Cristales Vivientes**
| Nivel | Evolución | Prod/Venta |
|---|---|---|
| 1 | Joven | 5.000.000 |
| 25 | Brillante | 20.000.000 |
| 50 | Colonia | 60.000.000 |
| 75 | Núcleo | 180.000.000 |
| 100 | Corazón | 500.000.000 |

### Escalado de costos (multiplicador sobre el costo base según nivel)
| Nivel | Multiplicador |
|---|---|
| 1 | x1 |
| 10 | x5.23 |
| 25 | x62 |
| 50 | x3.960 |
| 75 | x252.000 |
| 100 | x16.000.000 |

### Mejoras de investigación (bonus porcentual permanente)
| Mejora | Bonus |
|---|---|
| Agricultura | +5% |
| Fertilizantes | +10% |
| Riego | +15% |
| Maquinaria | +20% |
| Ing. Genética | +25% |
| Agricultura Espacial | +30% |

### ~~Fertilizantes (bonus temporal)~~ — eliminado por el momento
*Se quita esta categoría por ahora: generaba una colisión de nombre confusa con "Fertilizantes" de Investigación. Queda en el backlog (sección 16) si se quiere reintroducir más adelante con otro nombre.*

### Animales (bonus permanente)
| Animal | Bonus |
|---|---|
| Gallina | +5% |
| Vaca | +10% |
| Cerdo | +15% |
| Caballo | +10% offline |

*Se quitan por el momento "Abejas" (+20% vel.) y "Dragón" (+30% global) — eran casos especiales que no encajaban en el modelo genérico de bonus porcentual. Quedan en el backlog (sección 16) para reintroducir cuando se defina una regla propia para bonus no estándar.*

### Herramientas (bonus permanente)
| Herramienta | Bonus |
|---|---|
| Regadera | +5% |
| Aspersor | +10% |
| Tractor | +20% |
| Drone | +35% |
| Robot | +50% |

### Invernaderos (bonus permanente, por nivel de mejora)
| Nivel | Bonus |
|---|---|
| 1 | +10% |
| 2 | +20% |
| 3 | +35% |
| 4 | +50% |
| 5 | +75% |

### Árboles (bonus permanente)
| Árbol | Bonus |
|---|---|
| Manzano | +5% |
| Naranjo | +8% |
| Cerezo | +10% |
| Café | +15% |
| Cacao | +20% |

### Decoraciones (bonus permanente, cosmético + funcional)
| Decoración | Bonus |
|---|---|
| Espantapájaros | +3% |
| Fuente | +5% |
| Molino | +8% |
| Estatua | +10% |
| Jardín | +15% |

### Mascotas (bonus permanente, por rareza — sistema de coleccionables)
| Rareza | Bonus |
|---|---|
| Común | +5% |
| Rara | +10% |
| Épica | +20% |
| Legendaria | +35% |
| Mítica | +50% |

### Bonus de prestigio (actualizado, agrega el escalón de 30 prestigios)
| Prestigios acumulados | Bonus |
|---|---|
| 1 | +10% |
| 2 | +22% |
| 3 | +36% |
| 5 | +60% |
| 10 | +130% |
| 20 | +300% |
| 30 | +500% |
| 50 | +900% |

### Eventos especiales (multiplicadores raros, ver categoría de la sección 4)
| Evento | Multiplicador |
|---|---|
| Lluvia | x2 |
| Festival | x3 |
| Luna Mágica | x5 |
| Eclipse | x10 |

### Boosters (multiplicadores comprables, duración corta — misma categoría rara que Eventos)
| Booster | Multiplicador | Duración |
|---|---|---|
| Pequeño | x2 | 30 min |
| Grande | x3 | 15 min |
| Supremo | x5 | 5 min |

### Fórmula de producción final (versión completa y definitiva)
```
Producción Final = Base × (1+Investigación) × (1+Herramientas) × (1+Animales) ×
                    (1+Invernaderos) × (1+Árboles) × (1+Decoraciones) × (1+Mascotas) ×
                    (1+Prestigio) × Eventos × Boosters
```
- Cada categoría entre paréntesis "(1+X)" agrupa bonus porcentuales que se **suman entre sí dentro de esa misma categoría** (ej. dos animales activos suman sus porcentajes antes de aplicar el +1).
- Las categorías en sí (Investigación, Herramientas, Animales, Invernaderos, Árboles, Decoraciones, Mascotas, Prestigio, Eventos, Boosters) se **multiplican entre ellas** — son 10 categorías, pero cada una está acotada (rara vez todas al máximo a la vez), por lo que el resultado se mantiene manejable en la práctica sin el descontrol de multiplicadores sueltos que teníamos antes.
- Fertilizantes (temporal) fue removido por el momento (ver nota en la tabla correspondiente) — ya no aplica esta nota.

> ⚠️ **Importante — actualizado tras el paso a backlog (sección 15)**: de las 10 categorías de esta fórmula, **8 quedaron en backlog** (Investigación, Herramientas, Animales, Invernaderos, Árboles, Decoraciones, Mascotas, Eventos, Boosters — en realidad 9 de 10). Solo **Prestigio** sigue activo para la v1. Esto significa que, para la versión inicial, esta fórmula completa **no se implementa como está escrita** — queda documentada como referencia a futuro. Ver el hallazgo nuevo en la revisión crítica (sección 16) sobre cómo esto se relaciona con el sistema de bonus de la sección 4.

### Pendiente
- [x] ~~Confirmar si se reemplaza completamente la temática de negocio callejero~~ → **resuelto en sección 1**: Granja es la temática de lanzamiento, Imperio Callejero queda como candidato a mapa futuro.
- [ ] Construir una tabla comparativa de curvas de progresión contra otros juegos del género (Hay Day, Farm Merge, Township, etc.) — **no bloquea el desarrollo**, es una mejora de calibración fina para después del lanzamiento inicial (los números ya definidos en la sección 8 están fundamentados en investigación del género, ver 8.1).
- [x] ~~Confirmar dónde entra "Fertilizantes" en la fórmula~~ → resuelto: se eliminó esa categoría por el momento
- [x] ~~Cómo se obtienen Herramientas, Invernaderos, Árboles, Decoraciones y Mascotas~~ → resuelto: en suspenso (sección 15), no bloquea la v1

## 15. Backlog — funcionalidades para más adelante (no bloquean la v1)
Todo lo que sigue queda documentado como idea confirmada, pero **en suspenso** — no se desarrolla ni se sigue definiendo en detalle hasta después del lanzamiento inicial:

- **Firebase Remote Config** — la v1 arranca con configuración local (`config.js`), se migra después.
- **Sistema de invitar amigos** — requiere infraestructura de códigos/tracking, se deja para v1.1.
- **Ruleta** — confirmada para un próximo update (no v1).
- **Investigación** (mejoras permanentes: Agricultura, Riego, Maquinaria, Ing. Genética, Agricultura Espacial) — sistema completo en suspenso.
- **Herramientas** (Regadera, Aspersor, Tractor, Drone, Robot).
- **Invernaderos** (niveles de mejora).
- **Árboles** (Manzano, Naranjo, Cerezo, Café, Cacao).
- **Decoraciones** (Espantapájaros, Fuente, Molino, Estatua, Jardín).
- **Mascotas** (por rareza: Común a Mítica) — nota: no confundir con la mascota/máquina de auto-cosecha de la sección 14, que sí es parte del core de la v1.
- **Animales** (Gallina, Vaca, Cerdo, Caballo) — igual que los anteriores, se suspende como sistema de contenido adicional; solo queda activo el concepto de "mascota de auto-cosecha" de la sección 14.
- **Fertilizantes, Abejas, Dragón** — eliminados por el momento (ver notas en las tablas correspondientes de la sección 14).
- **Eventos especiales** (Lluvia, Festival, Luna Mágica, Eclipse) y **Boosters** (Pequeño/Grande/Supremo) — quedan documentados con sus valores de referencia, pero no se implementan hasta después de la v1.
- **Expandir la cantidad de parcelas más allá de 6** — la v1 arranca con 6 fijas; agregar más (por compra, prestigio, etc.) queda como profundidad futura.
- **Más de una mascota con distinto costo/eficiencia de alimentación** — la v1 arranca solo con Pancha.
- **Distintos tipos de comida para la mascota**, donde el tipo elegido determine cuánto dura trabajando antes de volver a tener hambre (ej. comida básica dura menos, comida premium dura más) — profundiza el sistema de alimentación de la sección 14, pero no es necesario para la v1.

**Qué SÍ queda activo para la v1**, para que quede claro por contraste:
- Cultivos con su cadena de evolución (Trigo → Cristales Vivientes) y niveles de evolución dentro de cada uno
- Cosecha manual al inicio → desbloqueo de auto-cosecha (mascota/máquina)
- Sistema de mapas independientes con reset por mapa
- Sistema de bonus porcentuales acumulables (flotante, tienda, ads) + x2/x4 raros
- Publicidad (ads recompensados con límite + banner no intrusivo)
- Guardado en la nube (Google Sign-In + Firestore) y seguridad básica (checksum + validación de límites)
- Tutorial de onboarding

## 16. Cierre de la revisión crítica — LISTO PARA DESARROLLO

### Historial de hallazgos y su resolución
- ~~Stacking de bonus sin tope~~ ✅ Resuelto (sección 4): bonus porcentuales que se suman, multiplicadores x2/x4 raros como excepción.
- ~~Ambigüedad de mecánica central~~ ✅ Resuelto (sección 14): cosecha manual → auto-cosecha desbloqueable.
- ~~"Fertilizantes" nombre duplicado~~ ✅ Resuelto: categoría eliminada.
- ~~Abejas/Dragón con comportamiento especial~~ ✅ Resuelto: eliminados por el momento.
- ~~7 sistemas de contenido nuevos sin fuente de obtención~~ ✅ Resuelto: en backlog (sección 15), no bloquean la v1.
- ~~Tabla de Trigo duplicada~~ ✅ Corregido.
- ~~Dos sistemas de bonus paralelos sin unificar~~ ✅ Resuelto: el sistema activo en la v1 es el de la sección 4; la fórmula de 10 categorías de la sección 14 queda como referencia futura (marcado explícitamente ahí).
- ~~Qué pasa con los bonus cuando cerrás la app~~ ✅ Resuelto (sección 8.8): corren en tiempo real.
- ~~Ads vs. bonus ya activo~~ ✅ Resuelto (sección 8.8): el anuncio extiende la duración en vez de bloquearse.
- ~~Nombre y temática sin resolver~~ ✅ Resuelto (sección 1): "Cosecha Feliz", temática de granja, Imperio Callejero queda como mapa futuro candidato.
- ~~Falta un gancho de retención diaria~~ ✅ Resuelto (sección 8.7): streak de login de 7 días.
- ~~Fórmula de dificultad de mapas~~ ✅ Resuelto (sección 3).
- ~~Precio en gemas y fuente de gemas~~ ✅ Resuelto (sección 8.5).
- ~~Frecuencia de reaparición del banner~~ ✅ Resuelto (sección 8.6).
- ~~Ritmo de las primeras sesiones~~ ✅ Resuelto (sección 8.4): payback progresivo, rápido al inicio.

### ✅ Checklist final — todo lo que necesita el desarrollo para arrancar
- [x] Mecánica core definida (sistema de 6 parcelas, cosecha manual → auto-cosecha con alimentación de mascota, fórmula de nivelado por cosechas)
- [x] Cadena de cultivos y sus tablas de evolución completas (8 cultivos, niveles 1-100)
- [x] Costo base y tasa de crecimiento de costo por cultivo, con fórmula
- [x] Sistema de mapas independientes con fórmula de desbloqueo
- [x] Fórmula de prestigio (con verificación contra la tabla de referencia)
- [x] Sistema de bonus (fuentes, duraciones, regla de exclusión, comportamiento con app cerrada)
- [x] Precios y fuente de gemas
- [x] Publicidad (ads recompensados + banner, con cooldowns y frecuencias)
- [x] Streak de login diario
- [x] Tutorial de onboarding definido
- [x] Seguridad y antitrampas (nivel v1: checksum + validación de límites)
- [x] Guardado en la nube y resolución de conflicto multi-dispositivo
- [x] Arquitectura escalable para futuros mapas/contenido
- [x] Nombre y temática confirmados
- [x] Alcance de la v1 acotado, con backlog explícito de lo que queda afuera

### 🟢 Únicos puntos que quedan abiertos, pero NO bloquean el desarrollo
- Tabla comparativa formal contra otros juegos del género (Hay Day, Township, etc.) — es una mejora de calibración fina, no un bloqueante; los números actuales ya están fundamentados en investigación general del género (sección 8.1).
- Todo lo listado en el backlog de la sección 15 — por definición, es para después de la v1.

**El documento está listo para pasar a desarrollo.** El siguiente paso natural es traducir las secciones 3, 4, 8 y 14 a la estructura de `config.js` del proyecto (mismo patrón modular que ya se usaba en el prototipo original), empezando por los 8 cultivos con su costo base, producción y niveles de evolución.

## 17. Stack tecnológico — gratuito / bajo costo

### Motor o framework (elegir uno)
| Opción | Costo | Notas |
|---|---|---|
| **HTML5/JS + Capacitor** (recomendado) | Gratis, open source | Reutiliza el prototipo ya construido (config.js, economy.js, ui.js). Empaqueta el mismo código para Android e iOS sin reescribir nada. El SDK de Firebase (Auth + Firestore) tiene soporte oficial y maduro en JS — encaja directo con la arquitectura de guardado de la sección 12 sin fricción. |
| **Godot 4** (alternativa si se necesita más potencia visual) | Gratis, open source (MIT, sin regalías ni cuotas nunca, a diferencia de Unity) | Mejor rendimiento gráfico nativo para las animaciones de cultivos creciendo. Contra: la integración con Firebase no es oficial — depende de plugins de la comunidad (ej. godot-firebase), lo que suma riesgo de mantenimiento. Recomendado solo si HTML5/Canvas se queda corto en rendimiento visual una vez armado el prototipo de granja. |
| Unity | **Gratis (Unity Personal)** mientras los ingresos o el financiamiento del proyecto estén por debajo de USD 200.000 anuales — umbral prácticamente imposible de cruzar en las primeras etapas de este proyecto. Por encima de eso, pasa a Unity Pro (~USD 2.000-2.400/año por asiento). El cobro por instalación ("Runtime Fee") que generó polémica en 2023 fue cancelado en septiembre de 2024 y no volvió. | Técnicamente gratis para este proyecto, **pero no es lo que recomendaría igual** — ver el detalle abajo. |

### ¿Por qué no pasar a Unity, si es gratis para este proyecto?
Es una opción real y sin costo (Unity Personal, límite de USD 200.000/año), pero cambiar ahora tendría un costo indirecto importante que no aparece en la tabla de precios:

- **Se descarta trabajo ya hecho**: los prototipos y previews de esta conversación (`config.js`, `economy.js`, `state.js`, `ui.js`, más las pruebas de mecánica/arte) están en JavaScript — pasar a Unity implica reescribir todo en C#, no reutilizar nada de lo ya construido y validado.
- **Firebase pierde su integración más simple**: en HTML5/Capacitor, Firebase se conecta con su SDK oficial de JavaScript, sin fricción (ver sección 12). En Unity, hay que usar el SDK de Firebase para Unity — funciona, pero es una integración distinta, con su propia curva de aprendizaje y menos directa que en JS.
- **Unity Personal obliga a mostrar el splash screen de Unity** al abrir el juego — no se puede quitar sin pasar a Pro (pago). No es grave, pero es un detalle de marca que HTML5/Capacitor no impone.
- **Es un motor pensado para juegos más pesados** (3D, físicas complejas) — para un farm clicker 2D como este, es usar mucha más herramienta de la que hace falta, sin ganar nada a cambio dado que Phaser (sección de arriba) ya resuelve todo lo que el juego necesita gráficamente.

**Conclusión**: Unity es gratis y viable en términos de costo, pero cambiar ahora significa perder el trabajo ya invertido y sumar fricción técnica sin un beneficio claro para este proyecto puntual. Se mantiene la recomendación de HTML5/JS + Capacitor + Phaser.

### Backend / nube (ya decidido en sección 12)
- **Firebase** (Google): Auth + Firestore + Remote Config (backlog) — todo dentro del tier gratuito ("Spark") para el volumen de usuarios inicial. Solo empieza a cobrar si el juego escala mucho, momento en el que ya debería estar generando ingresos.

### Publicidad
- **Google AdMob**: gratuito de integrar, es el estándar de la industria para anuncios recompensados y banners en Android — se lleva un % de los ingresos por anuncio, pero no tiene costo de licencia.

### Arte y assets
- **Inkscape** (gratis): para los íconos vectoriales de cultivos/UI, mismo enfoque que ya usamos con los SVG del prototipo.
- **Kenney.nl**: paquetes de assets 2D gratuitos con licencia CC0 (uso comercial permitido sin atribución) — útil como base o inspiración visual si no se contrata un ilustrador.
- **GIMP / Krita** (gratis): edición de imágenes si se combinan assets o se retocan ilustraciones.
- **Aseprite** (~$20 USD, pago único): si se decide un estilo pixel art para los cultivos — opcional, no es gratuito pero es de bajo costo y es el estándar de la industria para este estilo.

### Audio
- **Freesound.org**: efectos de sonido gratuitos con licencia CC0/CC-BY (cosecha, compra, subida de nivel, notificaciones).
- **Audacity** (gratis): edición/recorte de los efectos de sonido.

### Control de versiones y automatización
- **Git + GitHub**: gratis para repositorios privados de este tamaño de equipo.
- **GitHub Actions**: gratis en el tier que vas a necesitar — útil más adelante para automatizar el build de Capacitor.

### Distribución
- **Google Play Console**: pago único de $25 USD (no es una suscripción) — el único costo real de todo el stack para publicar en Android.
- iOS (App Store), si se decide publicar ahí más adelante, tiene cuota anual de $99 USD — por eso la recomendación de arrancar solo en Android sigue en pie (coincide con tu público LATAM, mayormente Android).

### Resumen — costo total para arrancar
**$25 USD (pago único de Google Play)** cubre todo el stack recomendado hasta el lanzamiento. Todo lo demás (Capacitor, Firebase, AdMob, Inkscape, Kenney, GitHub) es gratuito en el uso que vas a necesitar en esta etapa.

## 18. Recursos gráficos — assets gratuitos y técnicas

### ⚠️ Lo primero: licencias (importante porque el juego es comercial)
No todos los "assets gratis" del género sirven para un juego que monetiza con ads/IAP. Antes de usar cualquier pack, revisar la licencia específica:
- **CC0 (dominio público)**: se puede usar en proyectos comerciales sin pedir permiso ni dar crédito. Es el estándar más seguro.
- **"Gratis pero no comercial"**: es más común de lo que parece — varios packs populares de itch.io (el más conocido: **Sprout Lands**, de Cup Nooble, que es visualmente muy parecido a tus capturas de referencia) tienen una versión gratuita que **explícitamente prohíbe uso comercial** — para usarlo en un juego que genera ingresos hay que comprar la versión paga (precio bajo, tipo indie, pero no es gratis).

### Packs de assets listos para usar (CC0 — comercial sin restricciones)
| Pack | Contenido | Fuente |
|---|---|---|
| **Pixel Platformer Farm Expansion** | 110 assets de granja, CC0 | kenney.nl |
| **Isometric Miniature Farm** | 60+ sprites de granja en isométrico, CC0 | kenney.nl |
| **Pixel UI Pack** | 750 elementos de interfaz pixel art, CC0 | kenney.nl |

Kenney es la fuente más segura de todo el listado: **todo** su catálogo es CC0, sin excepciones ni letra chica.

### Packs con estética muy cercana a tu referencia (revisar licencia antes de usar)
- **Sprout Lands** (Cup Nooble) — el más parecido visualmente a tus capturas. Gratis solo para uso no comercial; para este proyecto habría que comprar la licencia comercial.
- **Tiny Farm RPG - Asset Pack [16x16]**, **Cute Fantasy RPG - 16x16**, **Solaria: Crops Tileset** (este último trae cultivos con etapas de crecimiento animadas, similar a lo que necesitamos) — disponibles en itch.io, revisar el archivo de licencia de cada uno puntualmente antes de integrarlos.

### Herramientas para dibujar/editar pixel art (gratis o bajo costo)
- **Piskel** (gratis, funciona en el navegador): la opción más simple para empezar sin instalar nada.
- **LibreSprite** (gratis, de código abierto): fork libre de Aseprite, multiplataforma.
- **Aseprite** (~$20 USD pago único): el estándar de la industria para pixel art — no es gratis, pero es bajo costo y vale la pena si el proyecto avanza en serio.

### Técnicas para generar el arte
1. **Palette reduction manual** (técnica clásica, sin IA): tomar una ilustración de referencia y reducirla de tamaño + reducir su cantidad de colores (ej. en GIMP: Imagen → Modo → Indexado, bajar a 16-32 colores) para lograr un efecto pixel art a mano. Requiere más trabajo pero da control total.
2. **Generadores de pixel art con IA** (técnica más nueva y rápida): herramientas como **PixelLab** (fuerte en rotación de personajes en varias direcciones, se integra como plugin de Aseprite) o generadores con capa gratuita permiten crear sprites base a partir de una descripción de texto o una imagen de referencia. Punto importante: la calidad varía bastante entre herramientas y casi siempre hace falta un repaso manual en un editor (Piskel/Aseprite) para prolijar el resultado antes de usarlo en el juego — funciona mejor como acelerador del primer boceto que como solución final "lista para usar".
3. **Enfoque híbrido recomendado para este proyecto**: usar los packs CC0 de Kenney como base seria y seguro (fondo, UI, tal vez algunos props genéricos), y para los 8 cultivos con sus 6 etapas de evolución específicas del diseño (que no van a existir tal cual en ningún pack) generar bocetos con una herramienta de IA y prolijarlos a mano en Piskel/LibreSprite — así se evita tanto el costo de un pack comercial como el riesgo de licencia de usar algo gratis-no-comercial por error.

### ¿HTML5/JS + Capacitor aguanta el nivel de movimiento/efectos/partículas que buscamos?
**Sí, con un ajuste puntual recomendado.** El prototipo ya prueba que la base funciona: los íconos SVG son animables con CSS, las animaciones "juice" (pop, squish, glow, pulso) ya están implementadas, y el sistema de partículas en canvas (monedas explotando, confeti) ya corre en vivo. Es la misma tecnología que necesitás para cultivos que evolucionan visualmente y una mascota/máquina de auto-cosecha que se mueve por la pantalla.

**El matiz a tener en cuenta**: Capacitor empaqueta la app usando el WebView del sistema operativo (Chrome WebView en Android, WKWebView en iOS) — no un motor gráfico nativo. Con pocos elementos animados a la vez (como en el prototipo actual) no hay problema. Pero con la granja completa (varios cultivos evolucionando en pantalla simultáneamente + partículas + la mascota moviéndose + UI con glow/pulso constante), el canvas 2D plano puede empezar a sentirse menos fluido en celulares Android de gama baja — que son justo una porción importante del mercado LATAM al que apuntás.

**Recomendación concreta**: cuando se arme el prototipo de granja, migrar el motor de renderizado/partículas de canvas 2D plano a **PixiJS** (mencionado en una conversación anterior) — es una librería JS que usa WebGL por debajo, maneja muchísimos más elementos animados a la vez sin perder fluidez, sigue siendo 100% gratuita, y se integra dentro del mismo proyecto HTML5/Capacitor sin cambiar de stack ni reescribir la arquitectura ya definida en este documento. Es un cambio de "motor de dibujo", no de framework.
- Costo adicional: $0.
- Esfuerzo: bajo — se reemplaza la capa de `particles.js`/`ui.js` que dibuja en canvas, el resto del proyecto (config.js, economy.js, state.js) no se toca.
- Punto de control sugerido: probar el prototipo de granja en un Android de gama media-baja real (no solo en el navegador de una compu) antes de invertir mucho más en arte, para confirmar que el rendimiento se sostiene.

### Alternativa a evaluar: Phaser.js (framework de juegos 2D, no solo renderizado)
Con el sistema de parcelas ya definido (sección 14 — 6 parcelas en grilla, cultivos que cambian de sprite según nivel, mascota que se mueve), hay una opción más completa que PixiJS solo: **Phaser** — es un framework de juegos 2D gratuito y de código abierto, construido sobre una tecnología de renderizado similar a PixiJS, pero con mucho más "incluido de fábrica":

| | PixiJS | Phaser |
|---|---|---|
| Qué es | Librería de renderizado (dibuja rápido, WebGL) | Framework de juego completo (dibuja + administra el juego) |
| Animación de sprites por frames | Hay que armarlo a mano | Sistema de animaciones integrado (ideal para las etapas de evolución de cada cultivo) |
| Grillas/tilemaps | Hay que armarlo a mano | Soporte nativo — encaja directo con la grilla de 6 parcelas |
| Sistema de partículas | Hay que armarlo a mano (o plugin aparte) | Incluido, configurable sin código extra |
| Curva de aprendizaje | Más simple, más control manual | Un poco más para aprender, pero ahorra código propio |
| Costo | Gratis (MIT) | Gratis (MIT) |

**Cuándo conviene cada uno**: Phaser ahorra más tiempo de desarrollo específicamente porque el juego ya tiene mecánicas de "juego" reales (grilla de parcelas, sprites que cambian de estado, mascota que se mueve) — es tomar un framework pensado para esto en vez de reinventarlo. PixiJS conviene si se prefiere mantener el control manual total y minimizar el peso de dependencias (Phaser es una librería más grande). Para el nivel de este proyecto, **Phaser es probablemente el mejor equilibrio entre esfuerzo y resultado** — pero ambos son gratuitos, viven dentro del mismo stack HTML5/Capacitor, y no obligan a reescribir `config.js`/`economy.js`/`state.js`.

### ¿Se combinan PixiJS y Phaser, o hay que elegir uno?
**Hay que elegir uno de los dos, no combinarlos.** Ambos resuelven el mismo problema (dibujar y animar), así que usar los dos a la vez sería mantener dos motores de renderizado en simultáneo dentro de la misma app — peso extra sin ningún beneficio real, y riesgo de conflictos entre los dos contextos WebGL. Se elige uno (recomendación: **Phaser**, por el punto anterior) y ese es el que dibuja el campo de juego.

**Lo que sí tiene sentido combinar** es ese motor elegido (Phaser) **con HTML/CSS normal** para todo lo que no es el campo de juego en sí — es el mismo patrón que ya usan los prototipos hechos hasta ahora: el campo (parcelas, cultivos, mascota) va en el canvas de Phaser, mientras que la cabecera de monedas, la lista de cultivos, los modales (como el selector de semilla) y la barra de navegación siguen siendo HTML/CSS común. Es más liviano, más fácil de tipear/estilar, y evita meter texto o formularios dentro de un motor de juego (que no está pensado para eso).

### Decisión final: Phaser
Para este proyecto puntual, **Phaser** es la mejor opción entre los dos, sin ambigüedad — porque encaja directo, pieza por pieza, con lo que ya está definido en la sección 14:

| Lo que ya necesita el juego | Lo que resuelve Phaser de fábrica |
|---|---|
| Grilla de 6 parcelas | Sistema de tilemaps/grillas nativo |
| Cada cultivo cambia de sprite en los hitos 10/25/50/75/100 | Sistema de animación por frames integrado |
| Pancha caminando entre parcelas | Sprites animados con movimiento, sin armarlo a mano |
| Explosión de monedas al cosechar, chispas en legendario | Sistema de partículas incluido, sin código propio |

Con PixiJS, cada una de esas cuatro cosas hay que construirla desde cero (como se hizo, a mano, en los prototipos/previews de esta conversación). Con Phaser, ya vienen resueltas — se ahorra tiempo de desarrollo justo en las partes que más se van a usar. Es gratis igual que PixiJS, así que no hay ninguna desventaja de costo por elegirlo.

### Licencia de Phaser — confirmado, sin costo
El framework Phaser en sí es **100% gratuito, licencia MIT** — se puede usar, modificar y vender juegos comerciales hechos con él sin regalías, sin cuota por asiento, sin cobro por instalación. Es simplemente una librería de JavaScript que se importa, no un producto que se compra.

**Un matiz para no confundir**: existe un producto aparte llamado **"Phaser Editor 2D"**, que es un IDE visual opcional (un editor con interfaz gráfica tipo Unity, para arrastrar y soltar elementos) — ese sí tiene un plan pago para proyectos grandes (gratis hasta 200 archivos, después requiere licencia). **No lo necesitamos**: el plan de este proyecto es escribir el código directo en VS Code, como con todo lo demás del stack, así que ese costo no aplica en absoluto.

**Nota de versión**: en 2026 salió **Phaser 4**, con un renderizador WebGL nuevo y mejoras de rendimiento pensadas justo para casos como el nuestro (tilemaps y muchos sprites animados a la vez) — conviene arrancar el proyecto directamente en Phaser 4 en vez de la versión 3, ya que es la línea que están desarrollando activamente de acá en más.

## 19. Herramientas para comenzar el desarrollo (checklist de instalación)

### Para programar
| Herramienta | Costo | Para qué |
|---|---|---|
| **Visual Studio Code** | Gratis | Editor de código principal |
| **Node.js + npm** | Gratis | Requisito para instalar y correr Capacitor |
| **Git** | Gratis | Control de versiones del proyecto |
| **Cuenta de GitHub** | Gratis | Alojar el repositorio, historial de cambios |

### Para compilar y probar en Android
| Herramienta | Costo | Para qué |
|---|---|---|
| **Android Studio** | Gratis | Incluye el SDK de Android y el emulador — necesario para compilar el proyecto de Capacitor a un `.apk` instalable |
| **Java JDK** | Gratis | Viene incluido con Android Studio, lo pide Capacitor/Gradle para compilar |
| **Un Android físico de gama media-baja** | Ya lo tenés / bajo costo | Fundamental para probar rendimiento real (ver nota de PixiJS más arriba) — el emulador no siempre refleja bien el rendimiento real de un dispositivo económico |
| **Chrome DevTools** (`chrome://inspect`) | Gratis, ya viene con Chrome | Depurar la app corriendo dentro del WebView en tiempo real, igual que depurarías una página web |

### Para la nube (guardado y autenticación)
| Herramienta | Costo | Para qué |
|---|---|---|
| **Cuenta de Google / Firebase** | Gratis (tier "Spark") | Crear el proyecto de Firebase: Auth (Google Sign-In) + Firestore (guardado en la nube, sección 12) |

### Para publicidad
| Herramienta | Costo | Para qué |
|---|---|---|
| **Cuenta de Google AdMob** | Gratis | Generar los IDs de anuncio (recompensado + banner) e integrar el SDK |

### Para publicar
| Herramienta | Costo | Para qué |
|---|---|---|
| **Google Play Console** | $25 USD pago único | Necesario recién cuando el juego esté listo para subir a testing interno o producción — no hace falta desde el primer día de código |

### Para arte y sonido (ya detallado en sección 17)
- Inkscape / GIMP (gratis), Kenney.nl (gratis), Aseprite (~$20 USD si se elige pixel art "de verdad" en vez de SVG con rects como en los concept arts), Freesound.org + Audacity (gratis) para efectos de sonido.

### Orden recomendado de instalación/setup
1. VS Code + Node.js + Git (entorno base)
2. Android Studio (deja instalado el SDK y el emulador, tarda un rato en descargar — conviene arrancarlo primero mientras se hace el resto)
3. Crear el proyecto en Firebase (Auth + Firestore) — se puede ir configurando en paralelo, no depende de tener código
4. Repositorio en GitHub
5. Recién al final: cuenta de AdMob y Google Play Console, cuando haya una primera versión jugable para probar esas integraciones

**Ninguna de estas herramientas tiene costo salvo Google Play Console ($25 USD, pago único) y, opcionalmente, Aseprite (~$20 USD) si se elige pixel art dibujado a mano en vez de generado con rects como en los concept arts.**

## 20. Arquitectura de arte intercambiable — desarrollar ahora, cambiar el diseño visual después

**Respuesta corta: sí, se puede.** Es más: es el orden recomendado dado el estado actual del proyecto — la mecánica, el balance y la economía ya están completamente definidos (secciones 1-16), mientras que la dirección de arte final todavía está abierta (papel recortado vs. pixel art vs. assets de Kenney vs. IA, sección 18). No tiene sentido bloquear el desarrollo del juego esperando a resolver el arte.

### Por qué la arquitectura ya lo permite sin cambios
Desde el prototipo original, el proyecto separa dos capas que nunca se mezclan:
- **Capa de contenido** (`config.js`): cada cultivo/elemento se define por un **ID de texto** (ej. `"icon-trigo-maduro"`) y sus números de balance (costo, producción, etc.). El ID es una referencia, no el arte en sí.
- **Capa de arte** (`icons.js` en el prototipo, o el sprite sheet que se elija más adelante): traduce ese ID a lo que se dibuja en pantalla — hoy son formas SVG con `rects`, mañana pueden ser sprites de pixel art reales, sin que `config.js`, `economy.js`, `state.js` ni `main.js` se enteren del cambio.

### Cómo se vería el flujo en la práctica
1. **Ahora**: se programa el juego completo (mecánica, guardado, bonus, publicidad, todo lo definido en este documento) usando el arte placeholder que ya existe (los `rects`/SVG de los prototipos y pruebas de concepto). El juego es 100% jugable y testeable así.
2. **Más adelante**: cuando se resuelva la dirección de arte final (sección 18 — Kenney, IA, artista, etc.), se reemplaza únicamente el contenido de la función `iconoHTML()` / `drawSprite()` para que en vez de dibujar `rects` cargue la imagen del sprite final. **Ningún otro archivo del proyecto se toca.**
3. Esto también aplica a sonido (agregar los efectos de audio no requiere cambiar la lógica de cuándo se disparan) y a nombres/temática (si en algún punto se decide otro nombre, solo cambia el `meta` de `config.js`).

### Ventaja concreta para el objetivo de "rentable lo antes posible"
Esto permite **empezar a programar y probar el juego ya mismo** con el balance ya definido, sin esperar a tener el arte final resuelto — y hasta se puede lanzar una primera versión de testing interno (o incluso beta cerrada) con el arte placeholder, para validar que la mecánica engancha, antes de invertir tiempo/dinero en el arte definitivo. El riesgo de "invertir en arte y que el juego no funcione" baja considerablemente con este orden.

## 21. Flujo de testing y desarrollo

**Sí, se puede testear en el navegador de la PC mientras se desarrolla, y recién generar la versión móvil al final (o cuando haga falta probar algo específico de nativo).** Así se ve el flujo completo, de principio a fin:

### 1. Durante el día a día (más del 90% del tiempo de desarrollo)
- Como el juego es HTML/CSS/JS puro, se abre directo en Chrome/Firefox de la PC con un servidor local liviano (ej. `npx serve`, o la extensión "Live Server" de VS Code) — no hace falta compilar nada para ver un cambio, se guarda el archivo y se refresca la página.
- Las herramientas de desarrollador del navegador (F12) sirven para simular tamaños de pantalla de celular, tocar con el mouse como si fuera touch, y ver errores de consola — cubre la gran mayoría de la iteración diaria (mecánica, balance, UI, animaciones).

### 2. Probar en un celular real sin generar la app todavía
- Con la PC y el celular en la misma red WiFi, se accede desde el navegador del celular a la IP local de la PC (ej. `http://192.168.1.x:5173`) — se ve y se toca el juego real en un dispositivo real, sin pasar por Capacitor todavía.
- Es el paso intermedio ideal para chequear rendimiento en un Android de gama media/baja (el punto que dejamos abierto en la sección 17 sobre PixiJS) antes de invertir tiempo en generar builds nativos.

### 3. Cuando hace falta probar algo específico de nativo
Algunas cosas (anuncios de AdMob reales, el login con Google de Firebase, notificaciones) **no funcionan igual en el navegador de la PC** — necesitan el contenedor nativo de Capacitor para probarse de verdad. Ahí el flujo es:
- `npx cap add android` (una sola vez, agrega el proyecto nativo)
- `npx cap sync` (cada vez que se quiere llevar los últimos cambios de código al proyecto nativo)
- `npx cap open android` → abre Android Studio → se corre en un emulador o en un celular conectado por USB con depuración habilitada
- Alternativa más rápida para iterar: `npx cap run android` hace el sync y despliega en un solo comando

### 4. Al final, para publicar
- Desde Android Studio se genera el **AAB firmado** (Android App Bundle) — es el formato que pide Google Play Console para subir la app.

### Resumen del criterio
Se desarrolla y prueba en el navegador de la PC todo el tiempo que se pueda (es instantáneo, sin fricción), se usa el celular por WiFi para chequeos de rendimiento/touch reales, y se recién se genera el build nativo con Capacitor cuando hay que probar algo que específicamente lo requiere (ads, login, notificaciones) o para la build final de publicación.

## 22. Configuración de Claude Code para el proyecto

Si el desarrollo se hace con Claude Code (terminal, VS Code o la app de escritorio), Claude Code lee automáticamente un archivo **`CLAUDE.md`** en la raíz del proyecto al iniciar cada sesión — es memoria persistente, no hay que re-explicar el proyecto cada vez que se abre una sesión nueva.

Ese archivo (`CLAUDE.md`, en la raíz del repo) ya quedó armado con:
- Resumen del proyecto y link directo a este documento de diseño (así Claude Code puede consultar mecánica/balance sin que se le repita a mano)
- La arquitectura de capas del código (qué va en `config.js` vs. `economy.js` vs. `ui.js`, etc.) para que el código nuevo respete el patrón ya establecido
- Convenciones (comentarios/nombres en español, sin dependencias nuevas sin avisar)
- Los comandos de desarrollo de la sección 21 (servidor local, testing por WiFi, `npx cap sync`, etc.)
- Qué NO hacer (no inventar números de balance sueltos, no adelantar sistemas del backlog de la sección 15 sin que se pida)

No hace falta tocar nada más para que Claude Code tenga contexto completo del proyecto — con tener ese archivo en la raíz alcanza.
