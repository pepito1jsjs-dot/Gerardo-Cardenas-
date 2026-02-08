# 📋 GUÍA PASO A PASO: Desplegar en Netlify con www.domainia.ai

## 🎯 Objetivo Final
Tener tu chatbot IAacesible en **www.domainia.ai**

---

## PASO 1: Preparar el código (5 minutos)

### En VS Code:

1. Abre la terminal integrada: `Ctrl + Ñ`
2. Asegúrate de estar en la carpeta correcta:
   ```
   cd C:\Users\USER\Downloads\123
   ```
3. Verifica que tienes los archivos necesarios:
   ```
   dir
   ```
   Deberías ver: `index.html`, `style.css`, `script.js`, `manifest.json`, `netlify.toml`, etc.

---

## PASO 2: Crear repositorio GitHub (10 minutos)

### A) En tu computadora:

1. Abre PowerShell en la carpeta del proyecto
2. Ejecuta estos comandos:

```powershell
# Inicializar Git
git init

# Añadir todos los archivos
git add .

# Crear el primer commit
git commit -m "Chatbot IA: versión inicial con ChatGPT + DALL-E"
```

### B) En GitHub.com:

1. Ve a [github.com](https://github.com) y inicia sesión
2. Haz clic en el botón **+** → **New repository**
3. Nombre: `chatbot-ia` (o el que prefieras)
4. Descripción: "Chatbot con IA y generación de imágenes"
5. Elige **Public** (para que Netlify pueda acceder)
6. Haz clic en **Create repository**
7. GitHub te mostrará comandos: copia los de "push an existing repository"

### C) De vuelta en PowerShell:

```powershell
# Conectar con GitHub (reemplaza USERNAME y REPO)
git remote add origin https://github.com/TU-USUARIO/chatbot-ia.git

# Cambiar a rama main
git branch -M main

# Subir a GitHub
git push -u origin main
```

✅ Ahora tu código está en GitHub

---

## PASO 3: Conectar Netlify (5 minutos)

### A) En Netlify.com:

1. Ve a [netlify.com](https://netlify.com)
2. Haz clic en **Sign up** (o inicia sesión si tienes cuenta)
3. Selecciona **Sign up with GitHub**
4. Autoriza a Netlify para acceder a tus repositorios

### B) Crear nuevo sitio:

1. Una vez en el dashboard, haz clic en **Add new site** → **Import an existing project**
2. Selecciona **GitHub** como proveedor
3. Busca y selecciona el repositorio `chatbot-ia`
4. En **Deploy settings**:
   - **Branch to deploy:** `main`
   - **Build command:** (dejar vacío)
   - **Publish directory:** `.` (punto, el raíz)
5. Haz clic en **Deploy site**

⏳ Netlify comenzará a desplegar (toma 1-2 minutos)

✅ Cuando termine, verás un URL como: `https://chatbot-xxxxx.netlify.app`

---

## PASO 4: Conectar tu dominio www.domainia.ai (15 minutos)

### A) Si ya tienes el dominio registrado:

1. En el dashboard de Netlify, ve a **Site settings** → **Domain management**
2. Haz clic en **Add custom domain**
3. Escribe: `www.domainia.ai`
4. Netlify te pedirá confirmar (click ok)

### B) Actualizar DNS en tu registrador:

1. Netlify te dará **4 nameservers** como estos:
   ```
   dns1.p04.nsone.net
   dns2.p04.nsone.net
   dns3.p04.nsone.net
   dns4.p04.nsone.net
   ```

2. Ve a donde registraste `domainia.ai` (ej: GoDaddy, Namecheap, etc.)
3. Busca la sección de **DNS** o **Nameservers**
4. Reemplaza los nameservers actuales con los de Netlify
5. Guarda los cambios

⏳ Espera 24-48 horas para que se propague el DNS

---

## PASO 5: Verificar que funciona (2 minutos)

1. Abre https://www.domainia.ai en tu navegador
2. Deberías ver tu chatbot funcionando
3. Intenta:
   - Enviar un mensaje
   - Generar una imagen
   - Abrir configuración

✅ ¡Listo! Tu chatbot está en vivo

---

## 🔑 Información importante

### API Key de OpenAI

Actualmente está en `script.js`:
```javascript
const OPENAI_API_KEY = "sk-...";
```

**⚠️ SEGURIDAD:** Cuando lo pongas en producción, considera:

1. **Opción A - Usar variables de entorno en Netlify:**
   - En Netlify → Site settings → Environment
   - Añade: `OPENAI_API_KEY = tu-key`
   - En script.js: `const OPENAI_API_KEY = process.env.OPENAI_API_KEY;`

2. **Opción B - Backend proxy (más seguro):**
   - Crear un pequeño servidor Node.js que maneje las llamadas a OpenAI
   - Esto evita exponer la API Key

### Monitorear gastos OpenAI

- Ve a [platform.openai.com/account/billing](https://platform.openai.com/account/billing)
- Establece un limite de gastos mensuales
- Monitorea el uso de tokens

---

## 📱 Probar en Android/iPhone

### Android (Chrome):
1. Abre https://www.domainia.ai
2. Menú (3 puntos) → **Instalar aplicación**
3. ¡Ya está en tu pantalla principal como app!

### iPhone (Safari):
1. Abre https://www.domainia.ai
2. Toca **Compartir** → **Añadir a pantalla principal**
3. Toca el nombre y renómbralo
4. Toca **Añadir**

---

## 🐛 Solucionar problemas

| Problema | Solución |
|----------|----------|
| El sitio Netlify muestra 404 | Asegúrate de que `netlify.toml` está en el raíz |
| El API de OpenAI no funciona | Verifica que tu API Key es válida (sin espacios) |
| Los mensajes no se guardan | Limpia caché (Ctrl+Shift+Delete) y localStorage |
| El dominio no funciona | Espera 48h o verifica DNS en "Domain management" |
| La app móvil no se instala | Asegúrate que HTTPS está activo (Netlify lo hace automático) |

---

## 📧 Recapitulativo

- **Tu sitio en vivo:** https://www.domainia.ai
- **Dashboard Netlify:** https://app.netlify.com
- **Repositorio GitHub:** https://github.com/TU-USUARIO/chatbot-ia
- **API Key:** Almacenada en tu cuenta OpenAI

---

## ✅ Checklist Final

- [ ] Código subido a GitHub
- [ ] Repositorio conectado a Netlify
- [ ] Sitio desplegado en URL de Netlify
- [ ] Dominio www.domainia.ai agregado en Netlify
- [ ] DNS actualizado en registrador
- [ ] Página funciona en https://www.domainia.ai
- [ ] App instalable en Android/iPhone
- [ ] Chats se guardan en localStorage
- [ ] OpenAI API funciona
- [ ] DALL-E genera imágenes

---

¡Felicidades! 🎉 Tu chatbot está en vivo.

Cualquier duda sobre los pasos, avísame.
