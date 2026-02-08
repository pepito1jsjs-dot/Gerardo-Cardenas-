# 🚀 Guía de Despliegue Seguro

## Resumen de Opciones

| Plataforma | Dificultad | Costo | Mejor para |
|-----------|-----------|-------|-----------|
| **Vercel** | ⭐ Fácil | Gratis | Apps modernas, Next.js |
| **Railway** | ⭐ Fácil | $5-20/mes | Proyectos pequeños |
| **Heroku** | ⭐⭐ Media | Gratis (limitado) | Prototipos |
| **Docker + VPS** | ⭐⭐⭐ Difícil | $5-50/mes | Control total |

---

## ✨ Opción 1: Vercel (Recomendado)

La forma más rápida y segura.

### Paso 1: Preparar el proyecto
```bash
# Crear archivo vercel.json
cat > vercel.json << EOF
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    },
    {
      "src": "*.html",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server.js"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
EOF
```

### Paso 2: Push a GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/tu-usuario/tu-repo.git
git push -u origin main
```

### Paso 3: Conectar a Vercel
1. Ve a https://vercel.com
2. Click en "Import Project"
3. Selecciona tu repositorio
4. Haz click "Continue"

### Paso 4: Añadir variables de entorno
1. Cuando Vercel te pregunte, click en "Environment Variables"
2. Añade: `OPENAI_API_KEY` = `sk-proj-xxxxx`
3. Haz click "Deploy"

### Paso 5: Actualizar script.js
```javascript
const API_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : 'https://tu-proyecto.vercel.app';
```

**Listo! Tu app está en línea 🎉**

---

## 🚂 Opción 2: Railway

Muy intuitivo, tiene interfaz visual.

### Paso 1: Crear cuenta
- Ve a https://railway.app
- Sign up con GitHub

### Paso 2: Crear nuevo proyecto
1. Click "New Project"
2. Click "Deploy from GitHub repo"
3. Selecciona tu repositorio
4. Click "Deploy"

### Paso 3: Configurar variables
1. En el dashboard, ve a tu proyecto
2. Click en la app
3. Ve a "Variables"
4. Añade: `OPENAI_API_KEY=sk-proj-xxxxx`
5. Railway generará una URL pública (algo como `https://tu-proyecto-production-xxxx.railway.app`)

### Paso 4: Actualizar script.js
```javascript
const API_URL = 'https://tu-proyecto-production-xxxx.railway.app';
```

Listo! 🎉

---

## 🐳 Opción 3: Docker + Cloud Run (Google)

Para máximo control.

### Paso 1: Crear Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

ENV PORT=3000
EXPOSE 3000

CMD ["node", "server.js"]
```

### Paso 2: Crear .dockerignore
```
node_modules
npm-debug.log
.git
.env
.gitignore
.env.example
```

### Paso 3: Construir y testear localmente
```bash
# Construir imagen
docker build -t domainai .

# Ejecutar
docker run -p 3000:3000 -e OPENAI_API_KEY=sk-proj-xxxxx domainai

# Abrir http://localhost:3000
```

### Paso 4: Subir a Google Cloud Run
```bash
# Instalar Google Cloud CLI
# https://cloud.google.com/sdk/docs/install

gcloud login
gcloud config set project tu-proyecto-id

# Hacer deploy
gcloud run deploy domainai \
    --source . \
    --platform managed \
    --region us-central1 \
    --allow-unauthenticated \
    --set-env-vars OPENAI_API_KEY=sk-proj-xxxxx
```

---

## 🔒 Seguridad en Producción

### Variables de Entorno Seguros

**✅ EN VERCEL/RAILWAY:**
```
OPENAI_API_KEY=sk-proj-xxxxx
NODE_ENV=production
CLIENT_URL=https://tu-dominio.com
```

**❌ NUNCA en código:**
```javascript
const API_KEY = "sk-proj-xxxxx"; // ¡NUNCA!
```

### HTTPS Obligatorio
```javascript
// En server.js - Redirigir HTTP a HTTPS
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

### Rate Limiting
```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // 100 requests máximo
    message: 'Demasiadas solicitudes'
});

app.use('/api/', limiter);
```

### Logging
```bash
npm install winston
```

```javascript
const winston = require('winston');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        new winston.transports.File({ filename: 'combined.log' })
    ]
});

logger.info('Solicitud exitosa');
logger.error('Error: ' + error.message);
```

### Validación
```javascript
app.post('/api/chat', (req, res) => {
    // Validar que existe el campo
    if (!req.body.messages) {
        return res.status(400).json({error: 'Campo requerido: messages'});
    }
    
    // Validar que es un array
    if (!Array.isArray(req.body.messages)) {
        return res.status(400).json({error: 'messages debe ser un array'});
    }
    
    // Validar longitud
    if (req.body.messages.length === 0) {
        return res.status(400).json({error: 'messages no puede estar vacío'});
    }
    
    // Procesar...
});
```

---

## 📊 Monitoreo

### Vercel
- Dashboard integrado en https://vercel.com/dashboard
- Logs automáticos
- Analytics gratis

### Railway
- Dashboard en https://railway.app
- Logs en tiempo real
- Métricas de uso

### Google Cloud Run
```bash
# Ver logs
gcloud run logs read domainai --limit 50

# Ver métricas
gcloud monitoring dashboards list
```

---

## 🆘 Troubleshooting Producción

### Error: "Internal Server Error"
1. Verifica que OPENAI_API_KEY está configurada
2. Revisa los logs en tu plataforma
3. Verifica que la clave no está expirada

### Error: CORS
Ensure that:
```javascript
// Server
cors: {
    origin: 'https://tu-dominio.com',
    credentials: true
}
```

### Error: Timeout
Rate limiting era muy agresivo:
```javascript
rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 500 // Aumentar máximo
}
```

### Error: Out of memory
```bash
# Aumentar Node memory (Dockerfile)
CMD ["node", "--max-old-space-size=512", "server.js"]
```

---

## 🎯 Checklist Producción

- ✅ Variables de entorno configuradas
- ✅ `NODE_ENV=production`
- ✅ HTTPS habilitado
- ✅ CORS configurado correctamente
- ✅ Rate limiting activo
- ✅ Logging implementado
- ✅ Validación de input en servidor
- ✅ Errores no exponen detalles sensibles
- ✅ Clave API no está en código
- ✅ URL de cliente configurada

---

**¡Listo para producción! 🚀**
