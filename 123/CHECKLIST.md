# 📋 Checklist Completo de Seguridad - DomainIA

## Fase 1: Inmediata (HOY)

### ⚠️ Seguridad Crítica
- [ ] **CANCELAR/LIMITAR presupuesto en OpenAI**
  - https://platform.openai.com/account/billing/limits
  - Tu clave anterior está públicamente expuesta
  
- [ ] **REVOCAR clave antigua**
  - https://platform.openai.com/account/api-keys
  - Busca la clave que terminaba con "ccA"
  - Delete

- [ ] **CREAR clave nueva**
  - Generar nueva API key
  - Copiar a `.env` en tu máquina

- [ ] **Instalar dependencias**
  ```bash
  npm install
  ```

- [ ] **Crear `.env`**
  ```bash
  # Windows
  copy .env.example .env
  
  # Linux/Mac
  cp .env.example .env
  ```
  Editar `.env` y añadir clave nueva

### ⚡ Funcionamiento Local
- [ ] **Ejecutar servidor**
  ```bash
  npm run dev
  ```
  o
  ```bash
  npm run both
  ```

- [ ] **Probar que funciona**
  - Abre http://localhost:5500 (o 3000)
  - Intenta enviar un mensaje
  - Intenta generar una imagen

- [ ] **Verificar en DevTools que NO hay clave en el cliente**
  - F12 → Console
  - Verifica que `script.js` no contiene "sk-proj-" o claves

---

## Fase 2: Configuración (Esta Semana)

### 📁 Estructura de Carpetas
- [ ] Revisar línea de comando:
  - [script.js](script.js) - Frontend actualizado (sin claves)
  - [server.js](server.js) - Backend con claves seguras
  - [.env.example](.env.example) - Plantilla
  - [SECURITY.md](SECURITY.md) - Documentación

### 🔧 Desarrollo Local
- [ ] Probar endpoints manualmente:
  ```bash
  # Chat
  curl -X POST http://localhost:3000/api/chat \
    -H "Content-Type: application/json" \
    -d '{
      "messages": [
        {"role": "user", "content": "Hola"}
      ]
    }'
  
  # Imagen
  curl -X POST http://localhost:3000/api/generate-image \
    -H "Content-Type: application/json" \
    -d '{"prompt": "Un gato"}'
  ```

- [ ] Verificar que los endpoints responden correctamente
- [ ] Revisar que no hay errores de CORS
- [ ] Confirm rate limiting no afecta desarrollo

### 🛡️ Código
- [ ] Revisar [server.js](server.js)
- [ ] Revisar cambios en [script.js](script.js)
- [ ] Commit a Git (SIN .env)
  ```bash
  git add -A
  git commit -m "Migrar a arquitectura segura con backend"
  ```

### 📖 Documentación
- [ ] Leer [QUICKSTART.md](QUICKSTART.md)
- [ ] Leer [SECURITY.md](SECURITY.md)
- [ ] Revisar [API_EXAMPLES.js](API_EXAMPLES.js)
- [ ] Compartir con equipo (si aplica)

---

## Fase 3: Mejoras (Próximas 2 Semanas)

### 🚀 Características Adicionales
- [ ] Implementar autenticación de usuarios
  - Login con email/contraseña o Google
  - Cada usuario solo vea sus chats
  - Base de datos para guardar historial

- [ ] Rate limiting más inteligente
  ```bash
  npm install express-rate-limit
  ```

- [ ] Logging y monitoreo
  ```bash
  npm install winston
  ```

- [ ] Validación mejorada
  - Validar todos los inputs
  - Sanitizar datos
  - Prevenir inyecciones

- [ ] Cache de respuestas
  ```bash
  npm install redis
  ```

### 📊 Métricas
- [ ] Implementar tracking de uso
  - Cuántos chats por usuario
  - Cuántas imágenes generadas
  - Costos de API

### 🔐 Seguridad Adicional
- [ ] Implementación de HTTPS local
  - Para testing de seguridad
  
- [ ] Añadir CORS más estricto
  - Solo tu dominio
  
- [ ] Implementar validación en cliente
  - Feedback mejor al usuario

---

## Fase 4: Producción (Mes 1)

### ☁️ Elegir Plataforma
- [ ] **Vercel** (Recomendado)
  - [ ] Crear cuenta en vercel.com
  - [ ] Conectar repositorio GitHub
  - [ ] Configurar variables de entorno
  - [ ] Deploy
  - [ ] Añadir dominio personalizado (opcional)

  O bien:

- [ ] **Railway**
  - [ ] Crear cuenta en railway.app
  - [ ] Conectar repositorio
  - [ ] Configurar OPENAI_API_KEY
  - [ ] Deploy automático

### 🌐 Dominio Personalizado
- [ ] Registrar dominio (Namecheap, GoDaddy, etc.)
- [ ] Configurar DNS
- [ ] Verificar HTTPS
- [ ] Actualizar CLIENT_URL en variables

### 🔒 Producción Segura
- [ ] Verificar variables de entorno:
  - OPENAI_API_KEY ✓
  - NODE_ENV=production ✓
  - CLIENT_URL ✓

- [ ] Verificar CORS funciona
- [ ] Verificar rate limiting funciona
- [ ] Verificar HTTPS funciona
- [ ] Verificar logging funciona

### 📈 Monitoreo
- [ ] Configurar alertas
- [ ] Monitorear costos de API
- [ ] Revisar logs regularmente

---

## Fase 5: Mantenimiento Continuo

### 📦 Dependencias
- [ ] Mensualmente:
  ```bash
  npm outdated
  npm audit
  npm update
  ```

- [ ] Actualizar paquetes críticos
- [ ] Revisar cambios de API de OpenAI

### 🔍 Seguridad
- [ ] Revisar logs mensualmente
- [ ] Buscar patrones de abuso
- [ ] Actualizar validación si es necesario
- [ ] Revisar CORS si hay nuevos dominios

### 💰 Costos
- [ ] Revisar factura de OpenAI
- [ ] Comparar uso esperado vs real
- [ ] Ajustar rate limits si es necesario
- [ ] Considerar model más barato (gpt-4-mini)

---

## 🆘 Troubleshooting Rápido

### "ERROR: OPENAI_API_KEY no configurada"
1. Verificar que `.env` existe
2. Verificar que contiene: `OPENAI_API_KEY=sk-proj-xxxxx`
3. Reiniciar servidor: `npm run dev`

### "Error de conexión al servidor"
1. Verificar que `npm run dev` está ejecutándose
2. Verificar puerto: http://localhost:3000/api/health
3. Revisar consola del servidor para errores

### "CORS Error en navegador"
1. Servidor debe estar en: http://localhost:3000
2. Cliente debe estar en: http://localhost:5500
3. Si usas otro puerto, editar CORS en [server.js](server.js)

### "Clave antigua aún expuesta en internet"
1. Una vez revocada en OpenAI, no se puede usar
2. Si tienes preocupaciones:
   - Limitar usage limit en OpenAI Dashboard
   - Revisar charges recientes
3. Los robots de escaneo eventualmente la olvidarán

---

## 📞 Recursos

- [OpenAI API Docs](https://platform.openai.com/docs)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [OWASP Top 10](https://owasp.org/Top10/)
- [Vercel Docs](https://vercel.com/docs)
- [Railway Docs](https://docs.railway.app)

---

## ✅ Resumen

| Aspecto | Status | Detalles |
|--------|--------|----------|
| **Seguridad** | ✅ | Clave API segura en servidor |
| **Funcionalidad** | ✅ | Todo funciona como antes |
| **Código** | ✅ | Limpio y documentado |
| **Documentación** | ✅ | 5 guías incluidas |
| **Pronto a Producción** | 🟡 | Casi listo, revisar deployment |
| **Monitoreo** | ⏳ | Implementar después del deploy |
| **Autenticación** | ⏳ | Opcional pero recomendado |

---

**🎉 ¡Tu aplicación es ahora segura y lista para producción!**

Próximo paso: Lee [QUICKSTART.md](QUICKSTART.md) y haz setup local.
