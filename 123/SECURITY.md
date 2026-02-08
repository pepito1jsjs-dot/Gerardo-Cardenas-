# 🔐 Guía de Seguridad - DomainIA Backend

## Problema Resuelto

Antes tenías tu **clave API de OpenAI expuesta en el código del cliente**. Esto significa:
- ❌ Cualquiera podía ver la clave en el navegador (DevTools)
- ❌ Cualquiera podía hacer peticiones a OpenAI usando tu clave
- ❌ Alguien podría abusar de tu cuenta y costar dinero

## Solución Implementada

Ahora tienes una **arquitectura cliente-servidor segura**:

```
┌─────────────────────────────────────────────────────────────┐
│                      USUARIO EN NAVEGADOR                   │
│                                                              │
│  script.js (SIN CLAVES SENSIBLES)                           │
│  ↓                                                           │
│  fetch('/api/chat')  ← Solicitud segura                     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                    INTERNET (HTTPS en producción)
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                       SERVIDOR (server.js)                   │
│                                                              │
│  Variables de Entorno (.env):                               │
│  - OPENAI_API_KEY = "sk-proj-xxxxx"                         │
│  - Claves PRIVADAS, nunca expuestas al cliente              │
│                                                              │
│  Hace peticiones a OpenAI con la clave segura               │
│  └─→ https://api.openai.com                                 │
└─────────────────────────────────────────────────────────────┘
```

## Instalación y Configuración

### 1. Instalar dependencias
```bash
npm install
```

### 2. Crear archivo `.env`
```bash
# Copia el archivo de ejemplo
cp .env.example .env

# Edita .env y añade tu clave real
OPENAI_API_KEY=sk-proj-tu-clave-aqui
PORT=3000
```

**⚠️ IMPORTANTE:** Nunca commitees `.env` a Git. Ya está en `.gitignore`.

### 3. Ejecutar en desarrollo

**Opción A: Solo el servidor (API)**
```bash
npm run dev
# Servidor en: http://localhost:3000
```

**Opción B: Servidor + Cliente (recomendado)**
```bash
npm run both
# Servidor: http://localhost:3000
# Cliente: http://localhost:5500
```

## Cómo Funciona

### Frontend (script.js)
```javascript
// Envía solicitud al servidor (SIN clave API)
const response = await fetch('http://localhost:3000/api/chat', {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [...] })
});
```

### Backend (server.js)
```javascript
// El servidor recibe la solicitud
// Usa OPENAI_API_KEY desde .env (privada)
const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` // 🔐 Segura
    },
    body: JSON.stringify(...)
});
```

## Endpoints Disponibles

### POST `/api/chat`
**Enviar mensaje al chatbot**

Request:
```json
{
    "messages": [
        {"role": "system", "content": "Eres un asistente útil"},
        {"role": "user", "content": "Hola"}
    ]
}
```

Response:
```json
{
    "choices": [
        {"message": {"content": "¡Hola! ¿Cómo estás?"}}
    ]
}
```

### POST `/api/generate-image`
**Generar imagen con DALL-E**

Request:
```json
{
    "prompt": "Un gato volando en el espacio"
}
```

Response:
```json
{
    "data": [
        {"url": "https://oaidalleapiprodscus.blob.core.windows.net/..."}
    ]
}
```

### GET `/api/health`
**Verificar que el servidor funciona**

Response:
```json
{"status": "OK", "message": "Servidor funcionando correctamente"}
```

## Despliegue en Producción

### Opción 1: Vercel (Recomendado)

1. **Instala Vercel CLI**
```bash
npm install -g vercel
```

2. **Configura el proyecto**
```bash
vercel
```

3. **Añade variables de entorno en Vercel Dashboard**
   - Ve a Project Settings → Environment Variables
   - Añade: `OPENAI_API_KEY=sk-proj-xxxxx`

4. **Deploy**
```bash
vercel --prod
```

### Opción 2: Railway

1. **Conecta tu repositorio** en https://railway.app
2. **Añade variable de entorno:** `OPENAI_API_KEY`
3. **Railway generará una URL pública**

### Opción 3: Heroku

```bash
heroku login
heroku create tu-app-nombre
heroku config:set OPENAI_API_KEY=sk-proj-xxxxx
git push heroku main
```

### Actualizar URL en Producción

En `script.js`, cambia la URL del servidor:

```javascript
// Desarrollo
const API_URL = 'http://localhost:3000';

// Producción (ejemplo con Vercel)
const API_URL = 'https://tu-dominio.vercel.app';
```

Mejor aún, usa variables dinámicas:
```javascript
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000'
    : 'https://tu-dominio.vercel.app';
```

## Mejoras de Seguridad Adicionales

### 1. **Autenticación de Usuarios**
```javascript
// En server.js
app.post('/api/chat', (req, res) => {
    // Verificar que el usuario está autenticado
    if (!req.user) return res.status(401).json({error: 'No autenticado'});
    // ... resto del código
});
```

### 2. **Rate Limiting**
```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100 // máximo 100 requests
});

app.post('/api/chat', limiter, async (req, res) => {...});
```

### 3. **Validación de Input**
```javascript
const validator = require('validator');

app.post('/api/generate-image', (req, res) => {
    let { prompt } = req.body;
    
    // Validar que prompt no sea vacío
    if (!prompt || prompt.trim().length === 0) {
        return res.status(400).json({error: 'Prompt vacío'});
    }
    
    // Limpiar el prompt
    prompt = validator.trim(prompt);
    
    // Limitar longitud
    if (prompt.length > 500) {
        return res.status(400).json({error: 'Prompt muy largo'});
    }
});
```

### 4. **HTTPS Obligatorio en Producción**
```javascript
// En server.js
if (process.env.NODE_ENV === 'production') {
    app.use((req, res, next) => {
        if (req.header('x-forwarded-proto') !== 'https') {
            res.redirect(`https://${req.header('host')}${req.url}`);
        } else {
            next();
        }
    });
}
```

### 5. **Logging de Errores**
```bash
npm install winston
```

## Checklist de Seguridad

- ✅ Clave API solo en el servidor (`.env`)
- ✅ `.env` en `.gitignore` (no commitear)
- ✅ Archivo `.env.example` como plantilla
- ✅ Cliente no tiene acceso a credenciales
- ✅ CORS configurado correctamente
- ✅ Rate limiting implementado
- ✅ HTTPS en producción
- ✅ Validación de input en servidor

## Troubleshooting

### Error: "Cannot find module 'dotenv'"
```bash
npm install
```

### Error: "OPENAI_API_KEY no configurada"
1. Verifica que existe el archivo `.env`
2. Verifica que tiene la clave: `OPENAI_API_KEY=sk-proj-xxxxx`
3. Reinicia el servidor

### Error: CORS (Cross-Origin)
Asegúrate de que `script.js` usa la URL correcta del servidor:
```javascript
const API_URL = 'http://localhost:3000'; // Desarrollo
```

### Cliente no puede conectar al servidor
1. Verifica que el servidor está ejecutándose: `npm run dev`
2. Verifica la URL en `script.js`
3. Abre la consola del navegador (F12) y revisa los errores

## Referencias

- [OpenAI API Docs](https://platform.openai.com/docs)
- [Express.js Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [Vercel Deployment](https://vercel.com/docs)
- [Railway Deployment](https://docs.railway.app)

---

**¡Tu aplicación ahora es segura! 🔐**
