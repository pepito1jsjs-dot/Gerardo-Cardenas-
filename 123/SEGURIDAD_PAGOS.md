# 🔐 SEGURIDAD - Sistema de Pagos

## ⚠️ ANTES DE EMPEZAR - LEE ESTO

### Tu Tarjeta NUNCA

❌ **NUNCA:**
- Compartas tu número de tarjeta conmigo
- Lo escribas en un txt, email, o chat
- Lo guardes en código
- Lo guardes en git
- Lo compartas con nadie excepto el banco y Mercado Pago

✅ **CORRECTO:**
- Tu número de tarjeta → Va directamente a Mercado Pago
- Mercado Pago procesa el pago
- El dinero va a tu banco
- Nadie más lo ve

---

## 🏦 Arquitectura de Seguridad

```
┌─────────────────────────────────────────────────────┐
│                    USUARIO                          │
│              (Navegador de tu cliente)              │
│                                                     │
│  script.js (NO tiene credenciales)                 │
│  Hace clic en "Comprar Premium"                    │
└─────────────────────────┬───────────────────────────┘
                          │
             fetch('/api/create-preference')
                          │
┌─────────────────────────▼───────────────────────────┐
│                    TU SERVIDOR                      │
│              (Node.js + Express)                    │
│                                                     │
│  Tienes: MERCADO_PAGO_ACCESS_TOKEN (en .env)       │
│          ↓                                          │
│          Crea "preferencia de pago"                 │
│          ↓                                          │
│          Obtiene URL de Mercado Pago               │
│          ↓                                          │
│  Responde al cliente con URL                       │
└─────────────────────────┬───────────────────────────┘
                          │
           window.location.href = url_mp
                          │
┌─────────────────────────▼───────────────────────────┐
│                MERCADO PAGO (Seguro)               │
│                                                     │
│  Usuario ve: Formulario de pago                    │
│  Usuario ingresa: Su tarjeta                       │
│  ↓                                                 │
│  Mercado Pago cifra la tarjeta                     │
│  Procesa el pago                                   │
│  ↓                                                 │
│  CONFIRMADO ✅                                     │
│  ↓                                                 │
│  Envía notificación (webhook) a tu servidor       │
└─────────────────────────┬───────────────────────────┘
                          │
            POST /webhook/mercado-pago
                          │
┌─────────────────────────▼───────────────────────────┐
│               TU SERVIDOR                           │
│                                                     │
│  Recibe: "Pago confirmado para usuario X"         │
│  ↓                                                 │
│  Activa premium en base de datos                   │
│  ↓                                                 │
│  Notifica al cliente                               │
└─────────────────────────┬───────────────────────────┘
                          │
        Redirixe a tu app con pago confirmado
                          │
┌─────────────────────────▼───────────────────────────┐
│              USUARIO (De vuelta en tu app)         │
│                                                     │
│  ✅ Premium activado!                              │
│  ✅ localStorage: isPremium = true                 │
│  ✅ Badge ✨ Premium en perfil                     │
│  ✅ Dinero depositado en tu banco                  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 🔑 Tus Credenciales

### ACCESS_TOKEN (Privado - NUNCA compartas)
```
Esto es como tu clave de banco.
Tiene todo el poder para hacer transacciones.
SOLO debe estar en:
  ✅ Tu archivo .env (local)
  ✅ Variables de entorno en Vercel/Railway (protegidas)
  ❌ NUNCA en git
  ❌ NUNCA en código público
  ❌ NUNCA compartido
```

### PUBLIC_KEY (Casi público, pero cuidado)
```
Es un poco más seguro que el Access Token.
Puede usarse en el frontend.
Pero en este proyecto no lo necesitamos.
```

---

## 🛡️ Cómo Tu Servidor Protege Todo

### request.js → server.js → Mercado Pago
```javascript
// 1. Usuario hace clic en botón
// ├─ Frontend: redirectToMercadoPago('premium-month')
// │
// 2. Frontend llama a tu servidor (SIN credenciales)
// ├─ fetch('/api/create-mercado-pago-preference', {...})
// │
// 3. Tu servidor (tiene el token abierto)
// ├─ mercadopago.preference.create(...)  // Usa el token
// ├─ Obtiene URL segura de Mercado Pago
// ├─ Envía URL al cliente
// │
// 4. Cliente va a URL de Mercado Pago
// ├─ Usuario ve formulario: Ingresa su tarjeta
// ├─ Mercado Pago cifra todo
// ├─ Pago procesado en servidores de MP
// │
// 5. Mercado Pago notifica a tu servidor
// ├─ POST /webhook/mercado-pago
// ├─ Tu servidor activa premium
// ├─ Guarda en base de datos
// │
// 6. Usuario redirigido a tu app
// ├─ Frontend detecta pago confirmado
// ├─ Muestra: ✅ Premium activado!
```

---

## 💾 Dónde Se Guarda Qué

### En Cliente (Navegador) - PÚBLICO
```javascript
localStorage:
├─ chatHistory      // OK - solo chats del usuario
├─ userProfile      // OK - datos públicos (nombre, email)
├─ userPreferences  // OK - temas y colores
└─ userSubscription // OK - fechas (no datos sensibles)

Nunca, NUNCA en localStorage:
├─ Números de tarjeta
├─ CVV
├─ Access Token de MP
├─ Contraseñas
```

### En Servidor - PRIVADO
```
.env (protegido por .gitignore):
├─ MERCADO_PAGO_ACCESS_TOKEN     // PRIVADO - El tesoro
├─ MERCADO_PAGO_PUBLIC_KEY       // Casi privado
├─ OPENAI_API_KEY                // PRIVADO
└─ DATABASE_PASSWORD             // PRIVADO

base de datos (cuando tengas):
├─ user_id        // OK - identificador
├─ email          // OK - email del usuario
├─ premium_plan   // OK - qué plan tiene
├─ expiry_date    // OK - cuándo expira
└─ payment_id     // OK - ID de Mercado Pago (para refunds)

Nunca guardar en BD:
├─ Tarjetas de crédito (MP las maneja)
├─ CVV (MP las maneja)
├─ Contraseñas sin encriptar
```

---

## 🚨 Escenarios de Riesgo

### ¿Qué pasa si alguien roba tu .env?
```
❌ Mal: Acceso token expuesto
✅ Bien: Puesto que está en .env y no en git, 
         probabilidad muy baja.
✅ Mejor: En Vercel/Railway, están encriptados
✅ Mejor: Puedes rotar el token en Mercado Pago
         → Genera uno nuevo: Inválida el viejo
```

### ¿Qué pasa si alguien compromete tu servidor?
```
❌ Mal: Pueden acceder a todo
✅ Bien: HTTPS encriptado
✅ Bien: Firewalls
✅ Bien: Cambiar token en MP cualquier momento
```

### ¿Qué pasa si alguien cuenta el número de una tarjeta?
```
❌ Muy Mal: Pero NO es culpa tuya si la tarjeta
           nunca tocó tu servidor
✅ Bien: Mercado Pago es responsable
✅ Bien: Tu app nunca ve la tarjeta
✅ Bien: El usuario es responsable de proteger su tarjeta
```

---

## ✅ Checklist de Seguridad

Antes de ir a producción:

### .env y Código
- [ ] .env NO está en git
- [ ] .gitignore incluye: .env, .env.local
- [ ] Access Token SOLO en .env
- [ ] Nunca hardcodear credenciales
- [ ] Revisar todo el código buscando "sk-" o "APP_USR" → 0 resultados

### Servidor
- [ ] HTTPS habilitado (en producción)
- [ ] CORS configurado (solo tu dominio)
- [ ] Rate limiting en /webhook (prevenir spam)
- [ ] Validación de webhook (Mercado Pago puede falsificar)
- [ ] Logs de transacciones (para auditoría)

### Usurio
- [ ] Términos de servicio (dice que MP usa tu data)
- [ ] Aviso de privacidad (dice qué guardas)
- [ ] Nunca pidas número de tarjeta (¡que lo haga MP!)

### Mercado Pago
- [ ] Sincronizar webhook URL (Production vs Sandbox)
- [ ] Verificar que recibes webhooks
- [ ] Probar en Sandbox antes de Production
- [ ] Tener contacto de soporte MP

---

## 🔄 Renovación de Credenciales

### Si el token se expone

1. En https://www.mercadopago.com.ar
2. **Desarrollador** → **Mis integraciones**
3. Click en **Rotar credenciales**
   - Mercado Pago genera nuevas
   - Las viejas se invalidan automáticamente
4. Actualizar `.env` con las nuevas
5. Desplegar nuevamente

### Cada 6 meses (rotación proactiva)
```
1. Genera credenciales nuevas
2. Actualiza en tu app
3. Prueba en Sandbox
4. Desplega en Producción
5. Invalida las viejas
```

---

## 📝 Logging y Auditoría

Debes registrar (sin datos sensibles):

```
2026-02-10 15:30:00 | Usuario user_123 creó preferencia premium-month
2026-02-10 15:33:00 | Webhook recibido para payment_456
2026-02-10 15:33:01 | Pago 456 CONFIRMADO - activando premium user_123
2026-02-10 16:01:00 | Usuario user_789 canceló suscripción
```

Nunca registres:
```
❌ Números de tarjeta
❌ CVV
❌ Access Token
❌ URLs completas con credenciales
```

---

## 🎯 Links Importantes

- **Mercado Pago Seguridad:** https://www.mercadopago.com.ar/seguridad
- **Documentación Developers:** https://developers.mercadopago.com.ar/
- **PCI Compliance (tarjetas):** https://www.pcisecuritystandards.org/

---

## 💡 Resumen

**Tu responsabilidad:**
- Mantener .env seguro
- HTTPS en producción
- Validar webhooks
- No pedir datos de tarjeta

**Responsabilidad de Mercado Pago:**
- Procesar tarjetas de forma segura
- Encriptar datos
- PCI Compliance
- Frauddetection

**Resultado:**
✅ Tu app segura  
✅ Usuarios confiados  
✅ Dinero en tu banco  

---

## ⚠️ FINAL - MUY IMPORTANTE

**NUNCA:**
```
1. Pidas a usuarios que espérennúmeros de tarjeta en tu app
2. Guardes números de tarjeta en tu base de datos
3. Compartas credenciales con otros
4. Uses el mismo token en múltiples apps
5. Commites .env a git
```

**SIEMPRE:**
```
1. Redirige a Mercado Pago (ellos manejan tarjetas)
2. Guarda solo response de MP (IDs, tokens)
3. Usa HTTPS en producción
4. Haz rotación de credenciales
5. Testa en Sandbox primero
```

---

**¡Tu sistema es SEGURO! 🔐**
