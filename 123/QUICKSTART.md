# 🚀 INICIO RÁPIDO - DomainIA Seguro

## Lo que cambió

Tu clave API de OpenAI **ya NO está en el código**. Ahora está en un servidor seguro privado.

### Antes (❌ INSEGURO)
```javascript
// ¡Clave expuesta al navegador!
const OPENAI_API_KEY = "sk-proj-xxxxx";
```

### Ahora (✅ SEGURO)
```javascript
// El servidor tiene la clave de forma privada
fetch('http://localhost:3000/api/chat', {...})
```

---

## Setup (3 pasos)

### 1️⃣ Instalar dependencias
```bash
npm install
```

### 2️⃣ Crear archivo `.env`
En Windows (PowerShell):
```bash
Copy-Item .env.example .env
```

Luego abre `.env` y añade tu clave:
```
OPENAI_API_KEY=sk-proj-tu-clave-aqui
NODE_ENV=development
PORT=3000
```

### 3️⃣ Ejecutar

**Opción A: Servidor solamente**
```bash
npm run dev
```
Abre http://localhost:3000 en el navegador

**Opción B: Servidor + Cliente en paralelo** (Recomendado)
```bash
npm run both
```
- Servidor: http://localhost:3000
- Cliente: http://localhost:5500

---

## ⚠️ IMPORTANTE: Tu clave anterior está comprometida

Tu clave OpenAI era pública en internet. **Debes hacer esto YA:**

1. Ve a https://platform.openai.com/account/billing/limits
2. **Cancela o limita tu presupuesto** inmediatamente
3. Ve a https://platform.openai.com/account/api-keys
4. **Revoca la clave anterior** (la que estaba en script.js)
5. **Crea una clave nueva**
6. Copia la clave nueva en `.env`

---

## Estructura del proyecto

```
📦 DomainIA/
├── server.js              ← Backend seguro (NUEVO)
├── script.js              ← Frontend actualizado
├── .env                   ← Claves privadas (NO commitear)
├── .env.example           ← Plantilla
├── SECURITY.md            ← Guía de seguridad detallada
└── package.json           ← Dependencias actualizadas
```

---

## Endpoints API

### Chat
```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hola"}]}'
```

### Generar imagen
```bash
curl -X POST http://localhost:3000/api/generate-image \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Un gato"}'
```

### Health check
```bash
curl http://localhost:3000/api/health
```

---

## Despliegue a Producción

Mira [SECURITY.md](SECURITY.md) sección "Despliegue en Producción"

Opciones fáciles:
- **Vercel** (Recomendado) - Gratis para pequeños proyectos
- **Railway** - Muy simple
- **Heroku** - Clásico

---

## Troubleshooting

**Error: "OPENAI_API_KEY no configurada"**
- Verifica que `.env` existe
- Verifica que tiene: `OPENAI_API_KEY=sk-proj-xxxxx`
- Reinicia el servidor

**Error: "Cannot POST /api/chat"**
- Verifica que el servidor está corriendo
- Verifica que usas `http://localhost:3000` en el navegador

**Error: CORS**
- El servidor debe estar en `http://localhost:3000`
- El cliente debe estar en `http://localhost:5500`

---

## Seguridad Checklist

- ✅ Clave API solo en el servidor
- ✅ `.env` nunca se commitea
- ✅ Código limpio de secretos
- ✅ Cliente seguro
- ✅ CORS configurado

---

**¡Listo! Tu app es ahora segura. 🔐**

Más detalles en [SECURITY.md](SECURITY.md)
