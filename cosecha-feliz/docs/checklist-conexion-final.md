# Cosecha Feliz — Checklist final de conexión de herramientas

Marcá cada uno en orden. Cuando los 7 estén tildados, el entorno está 100% conectado.

## ☐ 1. Node + npm + Git instalados
```bash
node -v && npm -v && git --version
```
Si los 3 responden con un número de versión, listo.

## ☐ 2. GitHub conectado por SSH
```bash
ssh -T git@github.com
```
Esperado: `Hi TU-USUARIO! You've successfully authenticated...`

## ☐ 3. Proyecto conectado a su repo de GitHub
Parado en la carpeta `cosecha-feliz/`:
```bash
git remote -v
```
Tiene que mostrar tu repo (`origin`) apuntando a `git@github.com:TU-USUARIO/cosecha-feliz.git`. Si todavía no lo conectaste:
```bash
git init
git add .
git commit -m "Setup inicial"
git branch -M main
git remote add origin git@github.com:TU-USUARIO/cosecha-feliz.git
git push -u origin main
```

## ☐ 4. Dependencias del proyecto instaladas
```bash
npm install
```
Tiene que crear una carpeta `node_modules/` sin errores en rojo.

## ☐ 5. Capacitor + Android conectados
```bash
npx cap add android
```
Crea una carpeta `android/` nueva en el proyecto — es el proyecto nativo que vas a abrir en Android Studio más adelante.

## ☐ 6. Firebase conectado con credenciales reales
1. Ir a la [Consola de Firebase](https://console.firebase.google.com) → tu proyecto → ícono de engranaje (⚙) → **Configuración del proyecto**.
2. Bajar hasta "Tus apps" → si no hay ninguna, click en el ícono **`</>`** (Web) → registrar la app (el nombre puede ser "Cosecha Feliz Web") → **no** hace falta activar Hosting.
3. Copiar el objeto `firebaseConfig` que te muestra.
4. Abrir `js/firebase-init.js` en el proyecto y **pegar tus valores reales** reemplazando los `"PEGAR_ACA"`.
5. Verificar: abrir el juego en el navegador (paso 7) y en la consola del navegador (F12) no debería aparecer ningún error de Firebase al cargar la página.

## ☐ 7. El juego abre en el navegador sin errores
Desde VS Code, click derecho sobre `index.html` → **Open with Live Server**. Se abre el navegador solo. Abrir la consola (F12) y confirmar que no hay errores en rojo — con el estado actual del proyecto (stubs sin la escena de Phaser conectada todavía) es normal que la pantalla se vea vacía, lo que importa acá es que no haya errores de carga de scripts.

---

## Con todo esto conectado, el siguiente paso es
Abrir Claude Code en la carpeta del proyecto (`claude`) y seguir los prompts de `docs/primeros-pasos-claude-code.md` — empezando por traer la escena de Phaser de la preview y conectarla a los datos reales de `config.js`.
