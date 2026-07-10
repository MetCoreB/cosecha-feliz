# Cosecha Feliz — Guía de instalación y setup (paso a paso)

Seguí esto en orden. Cada fase tiene una forma de verificar que quedó bien antes de pasar a la siguiente — no sigas si un chequeo falla, resolvelo primero.

---

## FASE 1 — Entorno base (Windows o macOS)

### 1.1 Node.js + npm
Es la base de todo lo demás (Capacitor, Claude Code, servidores locales lo necesitan).
- Descargar la versión **LTS** desde https://nodejs.org (el instalador ya incluye npm).
- Windows: ejecutar el `.msi` descargado, "Next" en todo.
- macOS: ejecutar el `.pkg` descargado.

**Verificar:**
```bash
node -v
npm -v
```
Debería mostrar un número de versión en ambos (ej. `v20.x.x` y `10.x.x`). Si da "comando no encontrado", reiniciar la terminal (o la PC) y probar de nuevo.

### 1.2 Git
- Windows: descargar de https://git-scm.com/download/win, instalar con las opciones por defecto.
- macOS: abrir Terminal y escribir `git --version` — si no está instalado, macOS ofrece instalarlo automáticamente (son las "Command Line Tools de Xcode").

**Verificar:**
```bash
git --version
```

### 1.3 Configurar Git y conectarlo con GitHub

**Paso 1 — Identidad** (para que tus commits queden firmados con tu nombre):
```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu@email.com"
```
Usá el mismo email de tu cuenta de GitHub para que los commits se asocien bien a tu perfil.

**Paso 2 — Crear cuenta de GitHub**: en https://github.com si no tenés una.

**Paso 3 — Conexión por SSH (recomendado)**: GitHub ya no acepta usuario/contraseña para subir código — hace falta una llave SSH o un token. SSH es lo más cómodo porque lo configurás una vez y no te vuelve a pedir nada:

```bash
# Generar la llave (dejar todo por defecto, apretar Enter en cada pregunta)
ssh-keygen -t ed25519 -C "tu@email.com"

# Copiar la llave pública generada
# macOS:
cat ~/.ssh/id_ed25519.pub | pbcopy
# Windows (PowerShell):
Get-Content ~/.ssh/id_ed25519.pub | Set-Clipboard
```
Después: GitHub → foto de perfil (arriba a la derecha) → **Settings → SSH and GPG keys → New SSH key** → pegar la llave copiada → Add SSH key.

**Verificar que quedó conectado:**
```bash
ssh -T git@github.com
```
Debería responder algo como `Hi TU-USUARIO! You've successfully authenticated`.

**Paso 4 — Configurar el nombre de rama por defecto** (opcional pero recomendado, GitHub usa "main" como estándar actual):
```bash
git config --global init.defaultBranch main
```

### 1.4 Comandos básicos que vas a usar todo el tiempo
```bash
git status              # qué archivos cambiaron desde el último commit
git add .                # marca todos los cambios para el próximo commit
git commit -m "mensaje"  # guarda esos cambios con una descripción
git push                 # sube los commits a GitHub
git pull                 # trae cambios nuevos desde GitHub (si trabajás desde más de una compu)
```

### 1.5 Archivo `.gitignore` del proyecto
Antes del primer commit, crear un archivo `.gitignore` en la raíz del proyecto para no subir cosas que no corresponden (dependencias pesadas, builds generados, claves privadas):
```
node_modules/
android/app/build/
ios/App/build/
.env
*.local
.DS_Store
```
Esto evita que el repo se llene de archivos generados automáticamente o, peor, que subas por error una clave de API/Firebase a un repo público.

### 1.6 Verificar que GitHub quedó bien configurado
Cuatro chequeos, del más simple al más completo — si los cuatro pasan, está 100% listo:

**Chequeo 1 — Identidad configurada:**
```bash
git config --list
```
Tiene que aparecer `user.name=...` y `user.email=...` con tus datos. Si no aparece nada, repetir el Paso 1 de la sección 1.3.

**Chequeo 2 — Conexión SSH con GitHub:**
```bash
ssh -T git@github.com
```
Respuesta esperada: `Hi TU-USUARIO! You've successfully authenticated, but GitHub does not provide shell access.` (ese mensaje es normal, no es un error — GitHub confirma que sos vos pero aclara que no te da una terminal ahí).
Si en cambio da `Permission denied (publickey)`, la llave SSH no quedó bien agregada en GitHub → repetir el Paso 3 de la sección 1.3.

**Chequeo 3 — Prueba real con un repo de prueba** (la forma más segura de confirmar que todo el flujo funciona de punta a punta):
```bash
mkdir prueba-github && cd prueba-github
git init
echo "# prueba" > README.md
git add .
git commit -m "primer commit de prueba"
git branch -M main
git remote add origin git@github.com:TU-USUARIO/prueba-github.git
git push -u origin main
```
(Antes de este último paso, crear el repo vacío "prueba-github" en github.com → botón verde "New").

**Chequeo 4 — Confirmar en el navegador:** entrar a `github.com/TU-USUARIO/prueba-github` y ver que aparece el archivo `README.md` que acabás de subir, con tu nombre de usuario como autor del commit.

Si los 4 chequeos salen bien, podés borrar el repo de prueba (tanto la carpeta local como en github.com, desde Settings → Delete this repository) y seguir con el proyecto real en la Fase 5.

### 1.7 Visual Studio Code
- Descargar de https://code.visualstudio.com e instalar.
- Abrir VS Code → ícono de Extensiones (barra lateral izquierda, ícono de cuadraditos) → buscar **"Live Server"** (de Ritwick Dey) → Install. Esto es lo que te deja abrir el juego en el navegador con un clic mientras programás.

---

## FASE 2 — Herramientas para compilar a Android

### 2.1 Android Studio
- Descargar de https://developer.android.com/studio.
- Instalar con las opciones por defecto — **este paso tarda bastante** (descarga el SDK de Android, el emulador, etc.), convenía dejarlo instalando de fondo mientras hacés el resto de esta guía.
- Al abrir Android Studio por primera vez, te va a ofrecer un "Setup Wizard" — aceptar todo por defecto ahí también.

**Verificar:** abrir Android Studio y que llegue a la pantalla principal sin errores. Con eso alcanza por ahora, todavía no hace falta crear ningún proyecto ahí.

### 2.2 Java JDK
Ya viene incluido con Android Studio — no hay que instalarlo aparte.

### 2.3 Un Android físico (para más adelante, no ahora)
Cuando llegue el momento de probar rendimiento real (sección 21 del documento de diseño), vas a necesitar:
- Activar "Opciones de desarrollador" en el celular (Ajustes → Acerca del teléfono → tocar 7 veces sobre "Número de compilación").
- Activar "Depuración por USB" dentro de Opciones de desarrollador.
No hace falta hacerlo todavía, es para cuando haya código para correr.

---

## FASE 3 — Firebase (guardado en la nube)

### 3.1 Crear el proyecto
- Ir a https://console.firebase.google.com con tu cuenta de Google.
- "Agregar proyecto" → nombre "Cosecha Feliz" (o el que prefieras) → seguir el asistente (podés dejar Google Analytics desactivado, no lo necesitás).

### 3.2 Activar Authentication
- Dentro del proyecto: menú lateral → **Build → Authentication → Get started**.
- Pestaña "Sign-in method" → habilitar **Google** como proveedor.

### 3.3 Activar Firestore
- Menú lateral → **Build → Firestore Database → Create database**.
- Elegir modo **"Start in test mode"** por ahora (reglas de seguridad más estrictas se configuran más adelante, cuando haya código real escribiendo datos).
- Elegir la región más cercana a tu público (ej. `southamerica-east1` para LATAM).

**Verificar:** que el panel de Firestore quede mostrando "No hay datos todavía" sin errores — con eso ya está listo para usarse desde el código más adelante.

---

## FASE 4 — Claude Code (para desarrollar con asistencia de IA)

### 4.1 Instalar
```bash
npm install -g @anthropic-ai/claude-code
```

### 4.2 Iniciar sesión
```bash
claude
```
La primera vez te va a pedir loguearte con tu cuenta de Anthropic (se abre el navegador) — seguí el flujo.

**Verificar:**
```bash
claude --version
```

### 4.3 Poner el archivo CLAUDE.md en el proyecto
El archivo `CLAUDE.md` que ya armamos va en la **raíz de la carpeta del proyecto** (donde vas a tener `index.html`, la carpeta `js/`, etc.). Claude Code lo lee automáticamente apenas abrís una sesión ahí adentro — no hace falta ninguna configuración extra.

---

## FASE 5 — Armar la carpeta del proyecto

```bash
mkdir cosecha-feliz
cd cosecha-feliz
git init
```
Copiar ahí adentro:
- El `CLAUDE.md` (raíz del proyecto)
- Una carpeta `docs/` con el `game-design-doc.md`
- Los archivos del prototipo (`index.html`, `css/`, `js/`) como punto de partida — ya los tenés de las sesiones anteriores

Subir a GitHub (creá el repo vacío en github.com primero, después):
```bash
git add .
git commit -m "Setup inicial del proyecto"
git branch -M main
git remote add origin git@github.com:TU-USUARIO/cosecha-feliz.git
git push -u origin main
```

---

## FASE 6 — Primer chequeo de que todo funciona junto

1. Abrir la carpeta del proyecto en VS Code (`code .` desde la terminal, parado en la carpeta, o "File → Open Folder").
2. Click derecho sobre `index.html` → **"Open with Live Server"**. Debería abrirse el navegador solo, mostrando el juego.
3. En una terminal, parado en la carpeta del proyecto, correr `claude` — debería arrancar la sesión y, si le preguntás "¿qué es este proyecto?", debería poder responderte usando el contenido del `CLAUDE.md`.

Si los 3 pasos funcionan, **el entorno está 100% listo** para empezar a programar `config.js` con las parcelas y los cultivos.

---

## Para más adelante (no bloquea el arranque)
- **Cuenta de AdMob** (https://admob.google.com) — recién hace falta cuando haya una primera versión jugable para integrar anuncios de prueba.
- **Google Play Console** ($25 USD pago único, https://play.google.com/console) — recién cuando el juego esté listo para subir a testing interno.
- **Herramientas de arte** (Inkscape, Kenney.nl, etc. — sección 18 del documento de diseño) — cuando se resuelva el arte final, no bloquea empezar a programar con arte placeholder.
