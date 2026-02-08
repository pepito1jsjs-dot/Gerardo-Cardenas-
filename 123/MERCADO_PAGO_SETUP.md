# 🚀 Guía Rápida - Configurar Mercado Pago

## Paso 1️⃣: Crear Cuenta (5 minutos)

1. Ve a https://www.mercadopago.com.ar
2. Haz clic en **"Crear cuenta"**
3. Completa con:
   - Email
   - Contraseña
   - Nombre completo
4. Verifica tu email (check en tu bandeja)

---

## Paso 2️⃣: Cuenta Bancaria (1 minuto)

1. En tu perfil → **Configuración** → **Datos bancarios**
2. Agrega tu cuenta (banco, cuenta, CUIT)
   - Aquí irá el dinero de las ventas
3. Mercado Pago pedirá confirmación del banco (tarda 2-3 días)
4. Mientras, puedes probar en **Sandbox** (ambiente de prueba)

---

## Paso 3️⃣: Obtener Credenciales (2 minutos)

1. En Mercado Pago, ve a: **Desarrollador** → **Mis integraciones**
2. Haz clic en **Tus integraciones**
3. Busca:
   - **Producción - Access Token** → CÓPIALO
   - **Producción - Public Key** → CÓPIALO

```
Búscalo así:
┌─────────────────────────────┐
│ Mis integraciones          │
├─────────────────────────────┤
│ > Producción                │
│ Access Token: APP_USR-...   │ ← ESTE
│ Public Key: APP_USR-...     │ ← ESTE
└─────────────────────────────┘
```

---

## Paso 4️⃣: Configurar .env (1 minuto)

Abre tu archivo `.env` y agrega:

```bash
# Copia EXACTAMENTE lo que obtuviste en Paso 3
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-xxxxxxxxxxxxxxxx
MERCADO_PAGO_PUBLIC_KEY=APP_USR-xxxxxxxxxxxxxxxx

# URLs (cambiar en producción)
WEBHOOK_URL=http://localhost:3000/webhook/mercado-pago
CLIENT_URL=http://localhost:5500
```

---

## Paso 5️⃣: Instalar Paquete (1 minuto)

```bash
npm install mercadopago
```

---

## Paso 6️⃣: Probar en Sandbox Primero (5 minutos)

En Mercado Pago:

1. **Desarrollador** → **Mis integraciones**
2. Busca: **Sandbox - Access Token**
3. Reemplaza en .env:
   ```bash
   MERCADO_PAGO_ACCESS_TOKEN=APP_USR-sandbox-xxxxxxx
   ```
4. Reinicia el servidor: `npm run both`
5. En tu app, haz clic en "Comprar Premium"
6. Usa estas tarjetas de prueba:

| Tarjeta | Número | CVV | Vencimiento |
|---------|--------|-----|-------------|
| Visa | 4111 1111 1111 1111 | 123 | 12/25 |
| Mastercard | 5555 5555 5555 4444 | 123 | 12/25 |

7. Cualquier nombre y documento funcionan

---

## Paso 7️⃣: Después del Pago (Testing)

### Si el pago fue exitoso:
1. Serás redirigido a tu app
2. Verificar en localStorage que `userSubscription` tiene `isPremium: true`
3. En Mercado Pago → **Reportes** → **Transacciones**, verás el pago

### Si algo falla:
1. Revisar console del navegador (F12)
2. Revisar console del servidor
3. Verificar que .env tiene el token correcto
4. Asegurarse que el servidor está ejecutándose

---

## Paso 8️⃣: Cambiar a Producción (1 minuto)

Cuando estés listo con dinero real:

```bash
# En .env, cambiar de:
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-sandbox-xxxxxxx

# A:
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-xxxxxxx  # Sin "sandbox"
```

⚠️ Esto solo funcionará si:
- Tu cuenta Mercado Pago está verificada
- Tu cuenta bancaria está confirmada

---

## 💡 Guía Visual - Dónde Encontrar Todo

### En tu App
```
[Perfil]
  └─> [Actualizar a Premium]
      └─> [Modal Premium]
          ├─ [Comenzar prueba gratis]    (gratis, 15 días)
          ├─ [$69 por 15 días]           (va a Mercado Pago)
          └─ [$159 por mes]              (va a Mercado Pago)
```

### En Mercado Pago
```
https://www.mercadopago.com.ar
  └─> [Tu Cuenta]
      ├─ Configuración → Datos bancarios
      ├─ Reportes → Transacciones (ver pagos)
      └─ Desarrollador → Mis Integraciones
          ├─ Producción
          │   ├─ Access Token
          │   └─ Public Key
          └─ Sandbox (para probar)
```

---

## ✅ Verificación

Para confirmar que está funcionando:

### Backend
```bash
# 1. Servidor ejecutándose
npm run both

# 2. Verificar que lee el token
# En server.js verás: "✅ Servidor seguro ejecutándose"

# 3. .env tiene token
# Abre .env y verifica MERCADO_PAGO_ACCESS_TOKEN
```

### Frontend
```javascript
// F12 (Developer Tools) → Console

// 1. Ver config
API_URL  // Debería ser "http://localhost:3000"

// 2. Haz clic en Comprar Premium
// Deberías ir a Mercado Pago (sandbox o producción)
```

### Mercado Pago
```
Reportes → Transacciones
└─ Verás tu prueba de pago ahí
```

---

## 🆘 Troubleshooting

### "Error: token inválido"
```
Soluciones:
1. Copiar token EXACTAMENTE (sin espacios)
2. Revisar que .env se guardó
3. Reiniciar servidor (npm run both)
```

### "Página en blanco después de pagar"
```
Soluciones:
1. Esperar 5 segundos
2. Refrescar página
3. Verificar console (F12) que premium esté guardado
```

### "El webhook no llega"
```
En localhost, MP no puede llegar a tu máquina.
Soluciones:
1. Para testing local, solo simular (ok)
2. Desplegar a internet (Vercel, Railway)
3. O usar ngrok para exponer localhost
```

### "Mercado Pago no lo reconoce como tarjeta válida"
```
Asegurarse:
- Estás en SANDBOX, no Producción
- Usando tarjeta de prueba (ver arriba)
- Nombres y documentos pueden ser ficticios
```

---

## 🎯 Testing Checklist

Antes de poner en producción:

- [ ] Crear cuenta Mercado Pago
- [ ] Obtener Access Token sandbox
- [ ] Configurar .env con token
- [ ] npm install mercadopago
- [ ] npm run both (servidor corriendo)
- [ ] Hacer clic en "[$69 por 15 días]"
- [ ] Ir a Mercado Pago (sandbox)
- [ ] Pagar con tarjeta de prueba
- [ ] Redirigido a tu app
- [ ] localStorage muestra premium activo
- [ ] Cambiar a Access Token producción
- [ ] Agregar cuenta bancaria real (Mercado Pago)
- [ ] ¡Listo para recibir dinero real!

---

## 📞 Si Necesitas Ayuda

- **Documentación Oficial:** https://developers.mercadopago.com.ar/
- **Centro de Ayuda:** https://www.mercadopago.com.ar/ayuda
- **API Reference:** https://developers.mercadopago.com.ar/es/reference

---

**¡Tu sistema de pagos está listo! 💰**

**Siguiente paso:** Lee [MERCADO_PAGO.md](MERCADO_PAGO.md) para detalles técnicos.
