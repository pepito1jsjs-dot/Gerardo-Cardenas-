# 🧪 Instrucciones de Prueba - Sistema Premium

## Cómo Probar el Sistema Premium Localmente

### Paso 1: Setup
```bash
npm install
npm run both
```

Abre: http://localhost:5500

---

## Escenarios de Prueba

### Escenario 1: Activar Prueba Gratuita (15 días)

1. **Haz clic en el botón de perfil** (esquina inferior izquierda)
2. **Haz clic en "Inicia sesión"**
   - Se simulará un login con Google
3. **Haz clic en "Actualizar a Premium"** (botón azul)
4. **Se abre el modal de Premium**
5. **Haz clic en "Comenzar prueba gratis"**
6. Verás: ✅ "Bienvenido a tu prueba de 15 días gratis"
7. **Vuelve al perfil**
   - Verás: ✨ PRUEBA (en rojo)
   - Contador: "Premium válido hasta: 25 febr. 2026" (15 días desde hoy)

---

### Escenario 2: Comprar Premium 15 días ($69)

1. Abre modal Premium nuevamente
2. Haz clic en **"$69 por 15 días"**
3. Verás: 💳 "En una aplicación real, aquí se procesaría el pago de $69 pesos"
4. Haz clic en OK
5. El sistema activará Premium por 15 días
6. En perfil verás: ⭐ Premium (en azul)

---

### Escenario 3: Comprar Premium Mensual ($159)

1. Abre modal Premium nuevamente
2. Haz clic en **"$159 por mes"**
3. Verás: 💳 "En una aplicación real, aquí se procesaría el pago de $159 pesos"
4. Haz clic en OK
5. El sistema activará Premium por 30 días
6. En perfil verás: 👑 Premium Mensual
7. Contador: "Premium válido hasta: 11 mar. 2026" (30 días desde hoy)

---

### Escenario 4: Cancelar Suscripción

1. Con una suscripción activa, abre el modal Premium
2. En la sección superior verás: "👑 Premium Mensual - X días restantes"
3. Haz clic en **"Cancelar suscripción"**
4. Confirma: "¿Estás seguro..."
5. Verás: ✅ "Suscripción premium cancelada"
6. Vuelves al plan gratis

---

### Escenario 5: Perfiles sin Sesión

1. **Sin iniciar sesión:**
   - Haz clic en botón Premium en el sidebar
   - Se abrirá modal Premium vacío
   - Si intentas activar un plan: "Por favor inicia sesión primero"

---

## Verificación Visual

### En el Perfil
**Sin Premium:**
```
Nombre: Usuario Google
Email: usuario@gmail.com
[✨ Actualizar a Premium]
[Cerrar sesión]
```

**Con Prueba Gratuita:**
```
Nombre: Usuario Google ✨ PRUEBA
Email: usuario@gmail.com
Premium válido hasta: 25 febr. 2026
[Ver suscripción]
[Cerrar sesión]
```

**Con Premium Mensual:**
```
Nombre: Usuario Google 👑 PREMIUM
Email: usuario@gmail.com
Premium válido hasta: 11 mar. 2026
[Ver suscripción]
[Cerrar sesión]
```

### En el Sidebar
- Se agrega botón: **👑 Premium** en el menú
- Haz clic para abrir modal con planes

### En el Modal Premium
Verás 4 planes en tarjetas:
1. ✓ Plan Gratis (actual si no tienes premium)
2. 🎉 Prueba Premium - 15 DÍAS GRATIS
3. ⭐ Premium 15 días - $69
4. 👑 Premium Mensual - $159

---

## Datos Guardados

Todo se guarda en **localStorage** con la clave `userSubscription`:

```javascript
// Abrir DevTools (F12)
// Console tab
localStorage.getItem('userSubscription')

// Salida (sin premium)
'{"isPremium":false,"plan":null,"startDate":null,"expiryDate":null}'

// Salida (con premium)
'{"isPremium":true,"plan":"premium-month","startDate":"2026-02-10T15:30:00.000Z","expiryDate":"2026-03-11T15:30:00.000Z"}'
```

---

## Pruebas de Lógica

### Verificar Cálculo de Días Restantes

```javascript
// En DevTools
getRemainingDays()  // Debería mostrar un número (14, 15, 29, 30, etc)
```

### Verificar si Premium Está Activo

```javascript
// En DevTools
isPremiumActive()   // Debería mostrar true o false
```

### Verificar Automáticamente la Expiración

```javascript
// El sistema revisa cada minuto si expiró
// Puedes cambiar el localStorage para simular expiración

localStorage.setItem('userSubscription', JSON.stringify({
    isPremium: true,
    plan: 'trial',
    startDate: '2026-01-01T00:00:00.000Z',
    expiryDate: '2026-01-02T00:00:00.000Z'  // Fecha pasada
}))

// Recarga la página
// Debería detectar que expiró y mostrar plan gratis
```

---

## Casos Edge

### 1. Premium a punto de expirar (1 día)
- Se muestra correctamente en UI
- Al día siguiente, se cancela automáticamente

### 2. Cambiar de plan
- Cancelas uno, activas otro
- Se guarda correctamente

### 3. Cerrar sesión con premium
- Se mantiene el premium en localStorage
- Al volver a iniciar sesión, sigue ahí

### 4. Limpiar localStorage
```javascript
localStorage.clear()  // Vuelve todo a 0
```

---

## Conexión con Backend (API)

Los endpoints disponibles son:

### Activar Prueba
```bash
curl -X POST http://localhost:3000/api/activate-trial \
  -H "Content-Type: application/json" \
  -d '{"userId":"user123"}'
```

Response:
```json
{
    "success": true,
    "message": "Prueba gratuita activada",
    "plan": "trial",
    "startDate": "2026-02-10T15:30:00.000Z",
    "expiryDate": "2026-02-25T15:30:00.000Z"
}
```

### Procesar Pago
```bash
curl -X POST http://localhost:3000/api/process-payment \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "planType": "premium-month",
    "amount": 159
  }'
```

Response:
```json
{
    "success": true,
    "message": "Pago de $159 procesado correctamente",
    "plan": "premium-month",
    "startDate": "2026-02-10T15:30:00.000Z",
    "expiryDate": "2026-03-11T15:30:00.000Z"
}
```

---

## Debugging

### En Developer Tools (F12)

**Console:**
```javascript
// Ver estado actual
userSubscription

// Ver si está activo
isPremiumActive()

// Ver días restantes
getRemainingDays()

// Simular expiración
userSubscription.expiryDate = new Date().toISOString()
localStorage.setItem('userSubscription', JSON.stringify(userSubscription))

// Recarga
location.reload()
```

**Storage:**
- Application tab → Local Storage → http://localhost:5500
- Busca `userSubscription`
- Puedes editar directamente

---

## Checklist de Pruebas

- [ ] Sin sesión: Modal muestra planes
- [ ] Sin sesión + click comprar: Pide login
- [ ] Activar prueba: Aparece badge ✨ PRUEBA
- [ ] Días correctos: Muestra 15 días para trial
- [ ] Cambiar plan: Cancela uno, activa otro
- [ ] Cancelar premium: Vuelve a plan gratis
- [ ] Contador decrece: Cada día muestra un número menos
- [ ] Expiración: Detecta cuando pasó la fecha
- [ ] localStorage: Datos se guardan correctamente
- [ ] Sidebar: Botón Premium aparece

---

## Próximos Pasos (Integración Real)

Para producción, necesitarás:

1. **Base de datos** (Firebase, MongoDB, PostgreSQL)
   - Guardar suscripciones por usuario
   - Historial de pagos

2. **Pasarela de pago** (Stripe, PayPal)
   - Procesar cobros reales
   - Webhooks para confirmación

3. **Email** (SendGrid, Mailgun)
   - Confirmación de pago
   - Recordatorios de expiración
   - Recibos

4. **Dashboard de Admin**
   - Ver suscripciones activas
   - Reportes de ingresos
   - Cancelaciones manuales

5. **Validación en Backend**
   - Verificar premium antes de activar funciones
   - Limitar uso según plan

---

**¡Listo para probar! 🎯**
