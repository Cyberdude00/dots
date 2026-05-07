# Configurar Google Drive OAuth

Esta guía te lleva desde cero hasta tener el botón "Connect Drive" funcionando en la extensión.

---

## Paso 1 — Crear proyecto en Google Cloud Console

1. Ve a [console.cloud.google.com](https://console.cloud.google.com)
2. Haz click en el selector de proyectos (arriba a la izquierda) → **New Project**
3. Nombre: `dots-app` → **Create**
4. Asegúrate de tener ese proyecto seleccionado

---

## Paso 2 — Activar la API de Google Drive

1. Menú izquierdo → **APIs & Services** → **Library**
2. Busca `Google Drive API`
3. Haz click → **Enable**

---

## Paso 3 — Crear credenciales OAuth

1. Menú izquierdo → **APIs & Services** → **Credentials**
2. Click **+ Create Credentials** → **OAuth client ID**
3. Si te pide configurar la pantalla de consentimiento primero:
   - **User Type**: External → **Create**
   - Llena: App name = `Dots`, User support email = tu email
   - En **Scopes** no agregues nada por ahora → **Save and Continue** hasta el final
4. De vuelta en **Create OAuth client ID**:
   - **Application type**: Web application
   - **Name**: `Dots Local Dev`
   - **Authorized redirect URIs** → **+ Add URI**:
     ```
     http://localhost:3000/integrations/google-drive/callback
     ```
5. Click **Create**
6. Se abre un modal con **Client ID** y **Client Secret** — cópialos

---

## Paso 4 — Llenar el .env del servidor

Abre `server/.env` y pega los valores:

```env
GOOGLE_CLIENT_ID=xxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxx
GOOGLE_REDIRECT_URI=http://localhost:3000/integrations/google-drive/callback
```

---

## Paso 5 — Agregar tu cuenta como usuario de prueba

(Necesario mientras la app está en modo "Testing")

1. En Google Cloud Console → **APIs & Services** → **OAuth consent screen**
2. Sección **Test users** → **+ Add Users**
3. Agrega tu correo de Gmail → **Save**

---

## Paso 6 — Reiniciar el servidor y probar

```powershell
# Detén el servidor (Ctrl+C) y vuelve a correr
npm run dev
```

Al arrancar deberías ver:
```
[dots] ✓ Google Drive OAuth configured
```

Luego abre la extensión de Chrome → el botón **Connect Drive** debería estar activo.

---

## Notas de seguridad

- `server/.env` está en `.gitignore` — nunca se sube a GitHub
- En producción, las variables se configuran como env vars del servidor (Railway, Render, Vercel, etc.), nunca en el repo
- Los tokens de usuario se guardan en memoria por ahora (se pierden al reiniciar el servidor); en Phase 3 se persistirán cifrados en base de datos
