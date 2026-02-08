# 🏗️ Estructura del Proyecto - DomainIA Seguro

```
📁 DomainIA/
│
├─ 📖 DOCUMENTACIÓN (LEE PRIMERO)
│  ├─ 🚀 QUICKSTART.md         ← EMPIEZA AQUÍ
│  ├─ 🔐 SECURITY.md            ← Detalles de seguridad
│  ├─ ✅ CHECKLIST.md           ← Lista de tareas
│  ├─ 📋 RESUMEN_CAMBIOS.md     ← Qué cambió
│  └─ 🚀 DEPLOYMENT.md          ← Cómo desplegar
│
├─ ⚙️ CONFIGURACIÓN
│  ├─ .env.example              ← Plantilla (copiar → .env)
│  ├─ .gitignore               ← Protege .env
│  ├─ package.json             ← Dependencias (actualizado)
│  └─ config.example.js        ← Config por ambiente
│
├─ 🖥️ SERVIDOR (BACKEND) - SEGURO
│  ├─ 🔥 server.js             ← Servidor principal (IMPORTANTE)
│  │   ├─ POST /api/chat       ← Enviar mensajes
│  │   ├─ POST /api/generate-image ← Generar imágenes
│  │   └─ GET /api/health      ← Verificar salud
│  │
│  └─ 📚 server-advanced.js    ← Versión mejorada con:
│      ├─ Validación total
│      ├─ Logging completo
│      ├─ Rate limiting
│      └─ HTTPS en production
│
├─ 🌐 CLIENTE (FRONTEND) - ACTUALIZADO
│  ├─ 📄 index.html            ← Interfaz (sin cambios)
│  ├─ 🎨 style.css             ← Estilos (sin cambios)
│  ├─ ✏️ script.js             ← ACTUALIZADO (sin claves)
│  │   └─ Ahora usa: http://localhost:3000/api/chat
│  │
│  ├─ 📱 service-worker.js     ← PWA (sin cambios)
│  └─ 📋 manifest.json         ← PWA config (sin cambios)
│
├─ 💾 DATOS
│  ├─ 📸 img/                  ← Imágenes
│  │   └─ DomainAii.jpg
│  │
│  └─ Almacenamiento local:
│      ├─ chatHistory          ← Historial de chats
│      ├─ userProfile          ← Perfil del usuario
│      └─ userPreferences      ├─ Preferencias
│
├─ 📚 EJEMPLOS Y REFERENCIAS
│  ├─ 📖 API_EXAMPLES.js       ← Ejemplos de uso
│  ├─ 📄 README.md             ← (ya existía)
│  └─ 📄 DEPLOY.md             ← (ya existía)
│
├─ 🚀 SCRIPTS
│  ├─ setup.sh                 ← Setup para Linux/Mac
│  ├─ setup.bat                ← Setup para Windows
│  ├─ start-server.js          ← (antiguo)
│  └─ netlify.toml             ← Deploy config
│
└─ 📦 DEPENDENCIAS (npm packages)
   ├─ express                  ← Framework de servidor
   ├─ cors                     ← Control de orígenes
   ├─ dotenv                   ← Variables de entorno
   ├─ node-fetch               ← HTTP requests
   ├─ live-server              ← Servidor local (cliente)
   └─ concurrently             ← Ejecutar múltiples scripts
```

---

## Flujo de Datos

```
┌────────────────────────────────────────────────────────────┐
│                      USUARIO                               │
│                 (Navegador Web)                            │
└──────────────────────┬─────────────────────────────────────┘
                       │
                       │  1. Usuario escribe mensaje
                       │  2. script.js captura input
                       │  3. fetch() a servidor
                       │
              http://localhost:3000
                       │
┌──────────────────────▼─────────────────────────────────────┐
│                    SERVIDOR                                │
│              (Node.js + Express)                           │
│              [server.js]                                   │
│                                                            │
│  ✓ Recibe solicitud                                        │
│  ✓ Valida datos                                            │
│  ✓ Lee OPENAI_API_KEY desde .env                          │
│  ✓ Hace request a OpenAI (con clave segura)               │
│  ✓ Retorna respuesta al cliente                            │
└──────────────────────┬─────────────────────────────────────┘
                       │
        https://api.openai.com
                       │
┌──────────────────────▼─────────────────────────────────────┐
│                    OpenAI API                              │
│                                                            │
│  ✓ Procesa tu solicitud                                   │
│  ✓ Genera respuesta                                        │
│  ✓ Carga tu tarjeta (si aplica)                           │
└────────────────────────────────────────────────────────────┘
```

---

## Componentes Clave

### 1️⃣ Frontend (script.js)
```javascript
// ANTES (INSEGURO)
const OPENAI_API_KEY = "sk-proj-xxxxx"; ❌

// DESPUÉS (SEGURO)
const API_URL = 'http://localhost:3000'; ✅

fetch(`${API_URL}/api/chat`, {
    // No hay claves aquí
    // El servidor las maneja
})
```

### 2️⃣ Backend (server.js)
```javascript
// El servidor recibe solicitudes
app.post('/api/chat', async (req, res) => {
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY; // ✅ SEGURO
    
    // Hace request a OpenAI
    fetch('https://api.openai.com/v1/chat/completions', {
        headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`
        }
    });
});
```

### 3️⃣ Variables de Entorno (.env)
```bash
# NO VER EN GIT (protegido por .gitignore)
# Solo visible en tu máquina
OPENAI_API_KEY=sk-proj-xxxxx
PORT=3000
NODE_ENV=development
```

---

## Dependencias

```json
{
  "dependencies": {
    "express": "Servidor web",
    "cors": "Controlar acceso entre dominios",
    "dotenv": "Cargar variables de entorno",
    "node-fetch": "Hacer requests HTTP",
    "live-server": "Servidor para el cliente"
  }
}
```

Instalar: `npm install`

---

## Comandos Disponibles

```bash
# Desarrollo
npm run dev              # Solo servidor (puerto 3000)
npm run both            # Servidor + Cliente (puertos 3000 + 5500)

# Cliente
npm run client          # Solo cliente (puerto 5500)

# Antiguo
npm start               # (aún disponible)
npm run server          # (renombrado a 'dev')
```

---

## Ambiente Variantes

### 🏠 Desarrollo Local
- Servidor: http://localhost:3000
- Cliente: http://localhost:5500
- Variables: .env
- Modo: Sin HTTPS, logs detallados

### 🌍 Producción (Ejemplo Vercel)
- Servidor: https://tu-dominio.vercel.app
- Cliente: https://tu-dominio.vercel.app
- Variables: Environment Variables en Vercel
- Modo: HTTPS, logs mínimos, rate limiting

---

## Archivos Ignorados por Git

```bash
.env                    # ← NUNCA COMMITEAR
node_modules/           # ← Demasiado grande
*.log                   # ← Logs del sistema
.DS_Store              # ← Mac específico
```

Protegido automáticamente por: `.gitignore`

---

## Estructura de Solicitud/Respuesta

### Chat
```javascript
// REQUEST (desde cliente)
fetch('/api/chat', {
    method: 'POST',
    body: {
        messages: [
            {role: 'user', content: 'Hola'}
        ]
    }
})

// RESPONSE (desde servidor)
{
    choices: [
        {
            message: {
                content: '¡Hola! ¿Cómo estás?'
            }
        }
    ]
}
```

### Imagen
```javascript
// REQUEST
fetch('/api/generate-image', {
    method: 'POST',
    body: {
        prompt: 'Un gato'
    }
})

// RESPONSE
{
    data: [
        {
            url: 'https://oaidalleapiprodscus.blob...'
        }
    ]
}
```

---

## Seguridad en Capas

```
┌─────────────────────────────────────────┐
│   CAPA 1: Navegador (Cliente)           │
│   - Ninguna clave visible               │
│   - Validación básica                   │
│   - Requests encriptados (HTTPS)        │
├─────────────────────────────────────────┤
│   CAPA 2: Servidor (Backend)            │
│   - Validación completa                 │
│   - Rate limiting                       │
│   - Logging y auditoría                 │
│   - Manejo de claves privadas           │
├─────────────────────────────────────────┤
│   CAPA 3: Variables de Entorno          │
│   - .env (nunca commiteado)             │
│   - Solo readable en servidor           │
│   - Diferentes por ambiente             │
├─────────────────────────────────────────┤
│   CAPA 4: OpenAI                        │
│   - HTTPS                               │
│   - Autenticación con API Key           │
│   - Rate limiting propio                │
└─────────────────────────────────────────┘
```

---

## Checklist Rápido

- [ ] Leer QUICKSTART.md
- [ ] Instalar: npm install
- [ ] Crear .env desde .env.example
- [ ] Ejecutar: npm run both
- [ ] Probar: http://localhost:5500
- [ ] Verificar F12 que no hay claves
- [ ] Revocar clave antigua en OpenAI
- [ ] Leer SECURITY.md
- [ ] Preparar despliegue (ver DEPLOYMENT.md)

---

**¡Listo para empezar! 🚀**

Próximo paso: [QUICKSTART.md](QUICKSTART.md)
