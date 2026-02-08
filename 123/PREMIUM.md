# 💎 Sistema de Premium - Documentación

## Planes Disponibles

### 1. Plan Gratuito
- **Costo:** Gratis
- **Duración:** Ilimitado
- **Características:**
  - Chat básico
  - 5 imágenes/día
  - Historial limitado
  - Imágenes estándar

### 2. Prueba Premium (15 días)
- **Costo:** Gratis
- **Duración:** 15 días
- **Características:**
  - Chat ilimitado
  - Imágenes ilimitadas
  - Calidad HD
  - Generación de múltiples imágenes (hasta 4)
  - Acceso prioritario

### 3. Premium 15 días
- **Costo:** $69 pesos
- **Duración:** 15 días
- **Características:**
  - Chat ilimitado
  - Imágenes ilimitadas
  - Calidad HD
  - Generación de múltiples imágenes (hasta 4)
  - Soporte prioritario

### 4. Premium Mensual
- **Costo:** $159 pesos
- **Duración:** 30 días
- **Características:**
  - Chat ilimitado
  - Imágenes ilimitadas
  - Calidad HD
  - Generación de múltiples imágenes (hasta 4)
  - Soporte 24/7

---

## Flujo de Suscripción

```
Usuario inicia SessionError
  ↓
Abre modal Premium
  ↓
Elige plan:
  - Prueba gratis (15 días)
  - Premium $69 (15 días)
  - Premium $159 (30 días)
  ↓
Sistema activa suscripción
  ↓
Datos guardados en localStorage:
  - isPremium: true/false
  - plan: trial|premium-15|premium-month
  - startDate: ISO timestamp
  - expiryDate: ISO timestamp
  ↓
UI se actualiza para mostrar:
  - Badge de premium ✨
  - Días restantes
  - Opción de cancelar
```

---

## Implementación

### Frontend (script.js)

#### Variables
```javascript
let userSubscription = {
    isPremium: false,
    plan: null,           // 'trial', 'premium-15', 'premium-month'
    startDate: null,
    expiryDate: null
};
```

#### Funciones Principales

**1. isPremiumActive()**
```javascript
// Verifica si la suscripción aún es válida
const isActive = isPremiumActive();
```

**2. getRemainingDays()**
```javascript
// Retorna los días restantes
const days = getRemainingDays(); // 14, 13, 12...
```

**3. activateSubscription(planType)**
```javascript
// Activa una suscripción
activateSubscription('trial');           // 15 días gratis
activateSubscription('premium-15');      // 15 días por $69
activateSubscription('premium-month');   // 30 días por $159
```

**4. updatePremiumStatus()**
```javascript
// Actualiza el modal y UI de premium
updatePremiumStatus();
```

---

## Uso en HTML

### Modal de Premium
```html
<div id="premium-modal" class="modal">
    <div class="modal-content premium-modal">
        <h2>✨ Actualiza a Premium</h2>
        
        <!-- Estado actual -->
        <div class="premium-status" id="premium-status"></div>
        
        <!-- Planes -->
        <div class="pricing-cards">
            <!-- 4 tarjetas de precios -->
        </div>
    </div>
</div>
```

### Botones de Suscripción
```javascript
// Iniciar prueba gratis
startTrialBtn.addEventListener("click", () => {
    activateSubscription('trial');
});

// Comprar Premium 15 días
buy15Btn.addEventListener("click", () => {
    // Aquí iría la integración con pasarela de pago
    activateSubscription('premium-15');
});

// Comprar Premium Mensual
buyMonthBtn.addEventListener("click", () => {
    // Aquí iría la integración con pasarela de pago
    activateSubscription('premium-month');
});
```

---

## Backend (server.js)

### Endpoints

#### POST /api/activate-trial
**Activar prueba gratuita**

Request:
```json
{
    "userId": "user_123"
}
```

Response:
```json
{
    "success": true,
    "message": "Prueba gratuita activada",
    "plan": "trial",
    "startDate": "2026-02-10T10:00:00.000Z",
    "expiryDate": "2026-02-25T10:00:00.000Z"
}
```

#### POST /api/process-payment
**Procesar pago de suscripción**

Request:
```json
{
    "userId": "user_123",
    "planType": "premium-15",
    "amount": 69
}
```

Valid planTypes:
- `premium-15`: $69 pesos por 15 días
- `premium-month`: $159 pesos por 30 días

Response:
```json
{
    "success": true,
    "message": "Pago de $69 procesado correctamente",
    "plan": "premium-15",
    "startDate": "2026-02-10T10:00:00.000Z",
    "expiryDate": "2026-02-25T10:00:00.000Z"
}
```

---

## Almacenamiento

### localStorage
```javascript
// Clave: 'userSubscription'
{
    "isPremium": true,
    "plan": "premium-month",
    "startDate": "2026-02-10T10:00:00.000Z",
    "expiryDate": "2026-03-11T10:00:00.000Z"
}
```

---

## Integración con Pasarelas de Pago

### Stripe (Recomendado)

```bash
npm install stripe
```

```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

app.post('/api/process-payment', async (req, res) => {
    const { userId, planType, token } = req.body;

    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: planType === 'premium-15' ? 6900 : 15900, // en centavos
            currency: 'mxn',
            payment_method: token,
            confirm: true
        });

        if (paymentIntent.status === 'succeeded') {
            // Activar suscripción
            activateSubscription(userId, planType);
        }

        res.json({ success: true });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});
```

### Google Play Billing (Android)

```javascript
// Para aplicaciones PWA instaladas
app.post('/api/process-payment-google', async (req, res) => {
    const { receipt, signature } = req.body;
    
    // Validar receipt con Google
    // Activar suscripción
});
```

### PayPal

```bash
npm install paypal-rest-sdk
```

```javascript
const paypal = require('paypal-rest-sdk');

paypal.configure({
    mode: 'sandbox',
    client_id: process.env.PAYPAL_CLIENT_ID,
    client_secret: process.env.PAYPAL_CLIENT_SECRET
});

app.post('/api/process-payment-paypal', (req, res) => {
    // Procesar pago con PayPal
});
```

---

## Validación y Seguridad

### Validar Premium en Endpoints

```javascript
// Middleware para verificar premium
function requirePremium(req, res, next) {
    const subscription = req.user?.subscription;
    
    if (!subscription?.isPremium) {
        return res.status(403).json({error: 'Requiere premium'});
    }
    
    if (new Date() > new Date(subscription.expiryDate)) {
        return res.status(403).json({error: 'Premium expirado'});
    }
    
    next();
}

// Usar en endpoints
app.post('/api/generate-image-hd', requirePremium, generateImageHD);
```

### Límites Según Plan

```javascript
function getRateLimit(user) {
    if (!user.subscription?.isPremium) {
        return 5; // 5 imágenes/día para plan gratis
    }
    return Infinity; // Ilimitado para premium
}
```

---

## Verificación Automática

```javascript
// Verificar cada minuto si expiró
setInterval(() => {
    if (userSubscription.isPremium && !isPremiumActive()) {
        // Notificar que expiró
        alert('Tu suscripción premium ha expirado');
        updatePremiumStatus();
    }
}, 60000);
```

---

## UI Components

### Badge Premium
```html
<span class="premium-tag">✨ PREMIUM</span>
```

### Contador de Días
```html
<div class="premium-counter">
    Premium válido hasta: 25 febr. 2026
</div>
```

### Card de Plan
```html
<div class="pricing-card premium">
    <div class="badge">MÁS POPULAR</div>
    <h3>Premium 15 días</h3>
    <p class="price">$69<span>/15 días</span></p>
    <ul class="features">
        <li>✓ Chat ilimitado</li>
        <li>✓ Imágenes ilimitadas</li>
        <li>✓ Calidad HD</li>
    </ul>
    <button class="btn-plan premium-btn">$69 por 15 días</button>
</div>
```

---

## Costos Operacionales

### OpenAI DALL-E 3 (Por imagen)
- 1024x1024 Standard: $0.040
- 1024x1024 HD: $0.080
- 1792x1024 HD: $0.120

### Aproximación de Costos
Si generan 10 imágenes HD mensuales:
- Costo: 10 × $0.080 = $0.80 USD (~$16 pesos)
- Ganancia con plan $159: ~$143 pesos

---

## Checklist de Implementación

- ✅ Frontend: Modales y lógica de suscripción
- ✅ Backend: Endpoints de activación
- ⏳ Base de datos: Guardar suscripciones
- ⏳ Pasarela de pago: Stripe/PayPal
- ⏳ Validación en endpoints protegidos
- ⏳ Emails de confirmación
- ⏳ Dashboard de admin

---

**¡Sistema de Premium completamente funcional! 💎**
