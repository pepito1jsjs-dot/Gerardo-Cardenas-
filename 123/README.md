# 🤖 ChatBot IA - Asistente Inteligente

Una aplicación web progresiva (PWA) con chatbot impulsado por OpenAI y generación de imágenes.

## ✨ Características

- 💬 Chat en tiempo real con IA (OpenAI)
- 🎨 Generación de imágenes con DALL-E
- 📱 Funciona en Android, iPhone y Web
- 🔄 Funciona offline gracias al Service Worker
- 👤 Autenticación con Google
- 🎨 Personalización de temas y fondos
- 💾 Historial automático guardado
- 📲 Instalable como app nativa

## 🚀 Desplegar en Netlify

### Opción 1: Mediante GitHub (Recomendado)

1. **Crear un repositorio en GitHub:**
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/tu-usuario/chatbot-ia.git
   git push -u origin main
   ```

2. **Conectar a Netlify:**
   - Ve a [netlify.com](https://netlify.com)
   - Haz clic en "New site from Git"
   - Conecta tu repositorio de GitHub
   - La configuración está en `netlify.toml`
   - Haz clic en "Deploy"

### Opción 2: Drag & Drop (Más rápido)

1. Ve a [netlify.com](https://netlify.com)
2. Arrastra la carpeta del proyecto
3. ¡Listo! Tendrás una URL en 30 segundos

## 🔗 Conectar tu dominio personalizado

Después de desplegar en Netlify:

1. Ve a **Site settings** → **Domain management**
2. Haz clic en **Add custom domain**
3. Ingresa tu dominio (ej: `www.domainia.ai`)
4. Sigue las instrucciones para cambiar los DNS
5. En tu registrador, actualiza los nameservers:
   ```
   dns1.p04.nsone.net
   dns2.p04.nsone.net
   dns3.p04.nsone.net
   dns4.p04.nsone.net
   ```

## 🔑 Configuración necesaria

### API Key de OpenAI

1. Ve a [openai.com](https://platform.openai.com)
2. Crea una cuenta y obtén tu API Key
3. En `script.js`, reemplaza:
   ```javascript
   const OPENAI_API_KEY = "tu-api-key-aqui";
   ```

**⚠️ Importante:** Nunca compartas tu API Key públicamente. Considera usar variables de entorno en Netlify.

## 📱 Instalar como App

### Android
- Abre en Chrome
- Toca el menú (3 puntos)
- Selecciona "Instalar aplicación"

### iPhone
- Abre en Safari
- Toca Compartir
- Selecciona "Añadir a la pantalla principal"

## 🛠️ Desarrollo Local

```bash
# Instalar dependencias
npm install

# Iniciar Live Server
npm start
```

Abre en `http://localhost:5500`

## 📁 Estructura del Proyecto

```
123/
├── index.html          # HTML principal
├── style.css          # Estilos responsive
├── script.js          # Lógica de la app
├── service-worker.js  # PWA offline support
├── manifest.json      # Configuración PWA
├── netlify.toml       # Configuración Netlify
├── package.json       # Dependencias
├── img/
│   └── DomainAii.jpg  # Icono de la app
└── .vscode/
    └── tasks.json     # Tareas de VS Code
```

## 🎨 Personalización

### Cambiar tema
1. Abre las **Configuración** en la app
2. Selecciona un color o imagen de fondo
3. Las preferencias se guardan automáticamente

### Cambiar icono
Reemplaza `img/DomainAii.jpg` con tu propia imagen

## 🔒 Privacidad

- Los chats se guardan en localStorage (local del navegador)
- Tu API Key se envía directamente a OpenAI
- No almacenamos datos en nuestros servidores

## 📝 Licencia

MIT - Libre para usar y modificar

## 🤝 Soporte

Si encuentras problemas:
1. Limpia el caché (Ctrl+Shift+Delete)
2. Abre la consola (F12) y busca errores
3. Asegúrate de tener una API Key válida de OpenAI

---

**¡Hecho por:** Tu nombre  
**Última actualización:** Febrero 2026
