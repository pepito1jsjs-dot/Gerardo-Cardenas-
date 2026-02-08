# 💳 Integración Mercado Pago - Guía Completa

## ⚠️ SEGURIDAD IMPORTANTE

**✅ LO CORRECTO:**
1. Usuario hace clic en "Comprar Premium"
2. Tu servidor crea una "preferencia de pago" en Mercado Pago
3. Usuario es redirigido a Mercado Pago (sitio seguro de MP)
4. Usuario paga con su tarjeta **DIRECTAMENTE EN MERCADO PAGO**
5. Mercado Pago confirma el pago a tu servidor
6. Tu app activa el premium

**❌ NUNCA:**
- Almacenar números de tarjeta
- Procesar tarjetas en tu servidor
- Recibir datos de tarjeta directamente

**Tu número de tarjeta → Una única persona lo ve → Mercado Pago (empresa confiable)**

---

## 🔧 Instalación

### Paso 1: Instalar dependencias
```bash
npm install
npm install mercadopago
```

### Paso 2: Crear cuenta en Mercado Pago

1. Ve a https://www.mercadopago.com.ar
2. Crea una cuenta (si no tienes)
3. Verifica tu email
4. Completa tu perfil (datos bancarios, etc)

### Paso 3: Obtener Credenciales

1. Inicia sesión en Mercado Pago
2. Ve a: **Desarrollador** → **Mis integraciones**
3. Click en **Tus integraciones**
4. Copia el **ACCESS TOKEN** (la llave larga)
5. Guarda tu **PUBLIC KEY** (también la necesitarás)

### Paso 4: Configurar .env

```bash
# Edita tu archivo .env
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-12345678-xxxxxxx
MERCADO_PAGO_PUBLIC_KEY=APP_USR-12345678-xxxxxxx
```

⚠️ **NO HAGAS GIT COMMIT** del .env  
✅ Está protegido por .gitignore

---

## 🚀 Cómo Funciona

### Flujo de Pago
```
[Usuarios de tu app]
        ↓
[Haz clic en "Comprar Premium"]
        ↓
[Tu servidor crea preferencia]
        ↓
[Redirige a Mercado Pago]
        ↓
[Usuario paga en https://mercadopago.com.ar]
        ↓
[Mercado Pago notifica a tu servidor (webhook)]
        ↓
[Tu app activa el premium]
        ↓
[Usuario redirigido a tu app]
```

---

## 📝 Endpoints API

### 1. POST /api/create-mercado-pago-preference
**Crear una preferencia de pago**

Request:
```json
{
    "planType": "premium-month",
    "userId": "user_123",
    "userEmail": "usuario@gmail.com"
}
```

Valid planTypes:
- `premium-15`: $69 por 15 días
- `premium-month`: $159 por 30 días

Response:
```json
{
    "success": true,
    "preferenceId": "123456789",
    "initPoint": "https://www.mercadopago.com.ar/checkout/v1/...",
    "sandboxInitPoint": "https://sandbox.mercadopago.com.ar/checkout/v1/..."
}
```

### 2. POST /webhook/mercado-pago
**Recibe notificaciones de Mercado Pago** (no necesita llamarla manualmente)

Mercado Pago enviará:
```json
{
    "type": "payment",
    "data": {
        "id": "123456789"
    }
}
```

Tu servidor obtendrá detalles del pago y activará la suscripción.

---

## 🧪 Probar en Sandbox (Desarrollo)

Mercado Pago tiene un ambiente de pruebas (sandbox) donde:
- No hay dinero real
- Puedes probar pagos ilimitadas veces
- Las tarjetas de prueba funcionan

### Tarjetas de Prueba

| Tipo | Número | CVV | Vencimiento |
|------|--------|-----|-------------|
| Visa | 4111 1111 1111 1111 | 123 | 12/25 |
| Mastercard | 5555 5555 5555 4444 | 123 | 12/25 |
| Amex | 3782 822463 10005 | 1234 | 12/25 |

**Para probar:**
1. En modal Premium, haz clic en "Comprar"
2. Irás a sandbox.mercadopago.com.ar
3. Usa una tarjeta de prueba arriba
4. Completa el flujo
5. Te redirigirá a tu app

---

## 💰 Dinero Real

Si cambias el ambiente a **PRODUCCIÓN**:

1. ✅ Mercado Pago verifica tu cuenta bancaria
2. ✅ El dinero va **directamente a tu banco**
3. ✅ Sin intermediarios
4. ✅ Sin comisiones adicionales (MP cobra su comisión normal)

**Tiempo de depósito:**
- Próximo día hábil (generalmente)
- O en el horario que configures

---

## 🔐 Seguridad de Credenciales

### Tipos de Keys
```
ACCESS_TOKEN:  
├─ público vs privado? → PRIVADO
├─ qué hace? → Toda la capacidad de transacciones
└─ dónde ir? → SOLO en .env del servidor

PUBLIC_KEY:
├─ público vs privado? → PÚBLICO
├─ qué hace? → Inicializar formularios, validaciones
└─ dónde ir? → Se puede usar en el frontend

CLIENT_ID/SECRET:
├─ público vs privado? → PRIVADO
├─ qué hace? → Autenticar tu aplicación
└─ dónde ir? → SOLO en .env del servidor
```

### Nunca expongas el ACCESS_TOKEN
```javascript
// ❌ MALO
const accessToken = "APP_USR-xxxxx";
fetch('/... token=' + accessToken)

// ✅ CORRECTO
// AccessToken solo existe en server.js, en .env
// El frontend hace fetch a /api/create-preference
// El servidor maneja el access token internamente
```

---

## 🛠️ Implementación Paso a Paso

### 1. Backend (server.js)

```javascript
const mercadopago = require("mercadopago");

mercadopago.configure({
    access_token: process.env.MERCADO_PAGO_ACCESS_TOKEN
});

// Endpoint para crear preferencia
app.post('/api/create-mercado-pago-preference', async (req, res) => {
    const { planType, userId, userEmail } = req.body;
    
    const preference = {
        items: [{
            title: 'Premium Plan',
            unit_price: 69,
            quantity: 1
        }],
        external_reference: userId,
        back_urls: {
            success: 'http://localhost:5500/payment/success',
            failure: 'http://localhost:5500/payment/failure'
        }
    };

    const response = await mercadopago.preference.create(preference);
    res.json({
        initPoint: response.body.init_point,
        sandboxInitPoint: response.body.sandbox_init_point
    });
});

// Webhook para recibir notificaciones
app.post('/webhook/mercado-pago', async (req, res) => {
    const paymentId = req.body.data.id;
    
    const payment = await mercadopago.payment.findById(paymentId);
    
    if (payment.body.status === 'approved') {
        // Activar premium en DB
        const userId = payment.body.external_reference;
        // await activatePremium(userId);
    }
    
    res.json({ success: true });
});
```

### 2. Frontend (script.js)

```javascript
async function redirectToMercadoPago(planType) {
    const response = await fetch(`${API_URL}/api/create-mercado-pago-preference`, {
        method: 'POST',
        body: JSON.stringify({
            planType: planType,
            userId: userProfile.id,
            userEmail: userProfile.email
        })
    });

    const data = await response.json();
    
    // Redirige a Mercado Pago
    window.location.href = data.sandboxInitPoint; // o initPoint en producción
}
```

---

## 📊 Monitoreo

### Ver Transacciones

1. Inicia sesión en Mercado Pago
2. Ve a **Reportes** → **Transacciones**
3. Verás todos los pagos ahí

### Webhook Logs

Mercado Pago mantiene historial de notificaciones:

1. **Desarrollador** → **Webhooks**
2. Verás cada notificación que envió
3. El estado (exitoso, fallido, reintentándose)

---

## 🚨 Errores Comunes

### Error: "token inválido"
- Verificar que el ACCESS_TOKEN en .env es correcto
- Copiar exactamente desde Mercado Pago
- Sin espacios, sin caracteres extra

### Error: "preferencia no encontrada"
- Esperar 1-2 segundos después de crear preferencia
- Verificar que el servidor está ejecutándose
- Revisar console del servidor

### Pago confirmado pero premium no se activa
- Webhook no llegó (IP bloqueada)
- En localhost, usar herramienta como `ngrok` para exponer IP pública
- O usar servicio como `webhook.site` para debugging

### Usuario redirigido pero sigue viéndose plan gratis
- Webhook aún no llegó (tarda segundos)
- Refrescar página
- Verificar localStorage que premio esté guardado

---

## 🌐 Despliegue a Producción

### Cambiar de Sandbox a Producción

1. **Producción debe estar verificada**
   - Cuanta bancaria confirmada
   - Perfil completo

2. **En .env cambiar:**
   ```
   MERCADO_PAGO_ACCESS_TOKEN=APP_USR-prod-xxxxx
   ```

3. **En código cambiar:**
   ```javascript
   // Usar initPoint en lugar de sandboxInitPoint
   window.location.href = data.initPoint;
   ```

4. **Webhook debe tener URL pública**
   ```
   WEBHOOK_URL=https://tudominio.com/webhook/mercado-pago
   ```

### Con Vercel / Railway

1. Agregar variables de entorno en dashboard:
   - `MERCADO_PAGO_ACCESS_TOKEN`
   - `WEBHOOK_URL` (tu dominio público)

2. Deploy normalmente

---

## 📞 Soporte

- **Mercado Pago Docs:** https://developers.mercadopago.com.ar/
- **API Reference:** https://developers.mercadopago.com.ar/es/reference
- **Centro de Ayuda:** https://www.mercadopago.com.ar/ayuda

---

## Checklist Implementación

- ✅ Cuenta Mercado Pago creada
- ✅ Access Token obtenido
- ✅ .env configurado
- ✅ npm mercadopago instalado
- ✅ Endpoints en server.js
- ✅ Función redirectToMercadoPago en script.js
- ✅ Botones de compra actualizados
- ✅ Webhook funcionando
- ✅ Pruebas en sandbox
- ✅ Listo para producción

---

**¡Tu sistema de pagos está listo para monetizar! 💰**
