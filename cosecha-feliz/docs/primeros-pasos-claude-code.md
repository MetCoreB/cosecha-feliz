# Cosecha Feliz — Primeros pasos con Claude Code

Con el proyecto ya descomprimido en tu carpeta y el `CLAUDE.md` en la raíz, abrí una terminal ahí adentro y corré:

```bash
claude
```

Va a leer `CLAUDE.md` solo, así que no hace falta que le expliques qué es el proyecto. Estos son los prompts sugeridos, en orden:

## 1. Setup inicial (git + dependencias + Capacitor)
```
Corré el setup inicial del proyecto: inicializá git, hacé el primer commit,
instalá las dependencias de package.json, y agregá la plataforma Android
con Capacitor. Contame cada paso antes de ejecutarlo.
```
Claude Code va a correr `git init`, `npm install`, `npx cap add android`, etc. — y te va a avisar antes de cada comando, no los tira todos de una.

## 2. Conectar el repo a GitHub
```
Ya tengo el repo vacío "cosecha-feliz" creado en GitHub bajo mi usuario
[TU-USUARIO]. Conectá el remoto por SSH y subí el primer commit.
```

## 3. Traer la escena de Phaser al proyecto real
```
Tengo el código de una escena de Phaser 4 (FarmScene) que armamos como preview
en otra conversación — te la pego abajo. Adaptala para que en vez de los
valores hardcodeados (CROP_VALUE, REGROW_MS) use CONFIG.crops, CONFIG.regrowMs
y las funciones de economy.js (valorDeNivel, etc.) que ya están en el proyecto.
Guardala en js/scenes/FarmScene.js y conectala desde main.js.

[pegar acá el código de preview-phaser4-v2.html]
```

## 4. Conectar Firebase
```
Ayudame a conectar Firebase Auth (Google Sign-In) y Firestore en state.js,
siguiendo el diagrama de la sección 12 del documento de diseño
(docs/game-design-doc.md). Necesito las credenciales de mi proyecto de
Firebase — te las paso cuando me las pidas.
```
(Vas a necesitar copiar la configuración de tu proyecto Firebase desde la consola: ícono de engranaje → Configuración del proyecto → "Tus apps" → agregar app web → te da el objeto `firebaseConfig`.)

## Recomendación general
Pedile a Claude Code que trabaje de a un paso por vez y te muestre qué va a hacer antes de tocar archivos o correr comandos — con un proyecto recién armado es mejor ir confirmando que se rompa algo por avanzar demasiado rápido.
