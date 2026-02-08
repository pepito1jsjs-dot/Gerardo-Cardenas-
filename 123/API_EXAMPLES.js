// ============================================
// EJEMPLOS DE USO SEGURO DE LA API
// ============================================

// Detectar si estamos en desarrollo o producción
const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const API_CONFIG = {
    // En desarrollo: servidor local
    development: {
        baseURL: 'http://localhost:3000',
        timeout: 30000
    },
    // En producción: tu dominio
    production: {
        baseURL: 'https://tu-dominio.vercel.app', // Cambia esto
        timeout: 30000
    }
};

const API_URL = isDevelopment ? API_CONFIG.development.baseURL : API_CONFIG.production.baseURL;

// ============================================
// CLIENTE HTTP SEGURO
// ============================================
class SecureAPI {
    constructor(baseURL) {
        this.baseURL = baseURL;
        this.timeout = 30000;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);

            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            // Validar respuesta
            if (!response.ok) {
                const error = await response.json().catch(() => ({ error: 'Error desconocido' }));
                throw new Error(error.error || `HTTP ${response.status}`);
            }

            return await response.json();

        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Timeout: El servidor tardó demasiado');
            }
            throw error;
        }
    }

    // Enviar mensaje
    async sendMessage(messages) {
        return this.request('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages })
        });
    }

    // Generar imagen
    async generateImage(prompt, options = {}) {
        return this.request('/api/generate-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt,
                n: options.n || 2,              // Número de imágenes (1-4)
                quality: options.quality || 'hd', // 'hd' o 'standard'
                size: options.size || '1024x1024' // '1024x1024', '1792x1024', '1024x1792'
            })
        });
    }

    // Verificar disponibilidad del servidor
    async healthCheck() {
        return this.request('/api/health');
    }
}

// Instancia global
const api = new SecureAPI(API_URL);

// ============================================
// EJEMPLOS DE USO
// ============================================

// Ejemplo 1: Chat simple
async function exampleChat() {
    try {
        const response = await api.sendMessage([
            {
                role: 'system',
                content: 'Eres un asistente útil'
            },
            {
                role: 'user',
                content: 'Hola, ¿qué tal?'
            }
        ]);

        console.log('Respuesta:', response.choices[0].message.content);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Ejemplo 2: Generar imagen
async function exampleImage() {
    try {
        const response = await api.generateImage('Un gato llevando gafas de sol en la playa');
        console.log('Imagen:', response.data[0].url);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Ejemplo 3: Verificar servidor
async function exampleHealthCheck() {
    try {
        const response = await api.healthCheck();
        console.log('✅ Servidor:', response.status);
    } catch (error) {
        console.error('❌ Servidor no disponible:', error.message);
    }
}

// ============================================
// MEJORES PRÁCTICAS
// ============================================

/*
1. ✅ NUNCA mantenga claves API en el cliente
   - Las claves deben estar SOLO en el servidor

2. ✅ SIEMPRE valide input en el servidor
   - No confíe en lo que envía el cliente

3. ✅ IMPLEMENTE rate limiting
   - Proteja su API de abuso

4. ✅ USE HTTPS en producción
   - Encriptará toda comunicación cliente-servidor

5. ✅ IMPLEMENTE autenticación de usuarios
   - Cada usuario solo vea sus datos

6. ✅ REGISTRE los logs del servidor
   - Importante para debugging y seguridad

7. ✅ Actualice dependencias regularmente
   - npm audit fix

8. ✅ NO exponga errores en producción
   - Logarlos pero mostrar genéricos al cliente
*/

// ============================================
// VALIDACIÓN DE INPUT (EJEMPLO)
// ============================================

function validateMessage(text) {
    // No vacío
    if (!text || text.trim().length === 0) {
        throw new Error('El mensaje no puede estar vacío');
    }

    // No demasiado largo
    if (text.length > 4000) {
        throw new Error('El mensaje es muy largo (máx 4000 caracteres)');
    }

    // No contiene caracteres peligrosos
    if (/<script|javascript:|onerror|onclick/i.test(text)) {
        throw new Error('Mensaje contiene caracteres no permitidos');
    }

    return text.trim();
}

async function safeSendMessage(text) {
    try {
        const validText = validateMessage(text);
        const response = await api.sendMessage([{role: 'user', content: validText}]);
        return response;
    } catch (error) {
        console.error('Validación fallida:', error.message);
        throw error;
    }
}

// ============================================
// MANEJO DE ERRORES
// ============================================

async function makeAPICallWithRetry(fn, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            console.error(`Intento ${i + 1} falló:`, error.message);
            
            if (i < maxRetries - 1) {
                // Esperar antes de reintentar (backoff exponencial)
                const delay = Math.pow(2, i) * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                throw error;
            }
        }
    }
}

// ============================================
// EJEMPLOS DE USO CON NUEVOS PARÁMETROS
// ============================================

// Ejemplo 1: Generar 2 imágenes en HD (default)
async function exampleImageHD() {
    try {
        const response = await api.generateImage('Un gato astronauta en la Luna');
        console.log('Imágenes generadas:', response.data.length);
        response.data.forEach((img, i) => {
            console.log(`Imagen ${i + 1}: ${img.url}`);
        });
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Ejemplo 2: Generar 4 imágenes en HD (máximo)
async function exampleImage4HD() {
    try {
        const response = await api.generateImage(
            'Un castillo de hielo mágico',
            { n: 4, quality: 'hd', size: '1024x1024' }
        );
        console.log(`Generadas ${response.data.length} imágenes`);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Ejemplo 3: Generar imagen en resolución panorámica (1792x1024)
async function exampleImagePanorama() {
    try {
        const response = await api.generateImage(
            'Paisaje futurista con ciudades flotantes',
            { n: 2, quality: 'hd', size: '1792x1024' }
        );
        console.log('Imágenes panorámicas generadas:', response.data.length);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Ejemplo 4: Opción económica (estándar en lugar de HD)
async function exampleImageStandard() {
    try {
        const response = await api.generateImage(
            'Una flor de colores vibrantes',
            { n: 1, quality: 'standard', size: '1024x1024' }
        );
        console.log('Imagen estándar generada');
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// ============================================
// PARÁMETROS DISPONIBLES
// ============================================

/*
generateImage(prompt, options)

Parámetros:
  prompt (string, requerido):
    Descripción de la imagen a generar
    Ejemplifique en detalle

  options.n (number, opcional):
    Número de imágenes a generar
    Valores: 1-4
    Default: 2

  options.quality (string, opcional):
    Calidad de las imágenes
    Valores: 'hd' | 'standard'
    Default: 'hd'
    Nota: 'hd' tarda más y cuesta más

  options.size (string, opcional):
    Tamaño de las imágenes
    Valores: '1024x1024' | '1792x1024' | '1024x1792'
    Default: '1024x1024'
    Nota: Otros tamaños solo están en DALL-E 3

Ejemplos:
  // 2 imágenes HD (default)
  api.generateImage('Un gato')

  // 4 imágenes HD
  api.generateImage('Un gato', { n: 4 })

  // 2 imágenes estándar (más rápido, más barato)
  api.generateImage('Un gato', { quality: 'standard' })

  // 2 imágenes panorámicas HD
  api.generateImage('Un gato', { size: '1792x1024' })

Costos aproximados (OpenAI DALL-E 3):
  1024x1024 standard:   $0.040 por imagen
  1024x1024 hd:        $0.080 por imagen
  1792x1024 hd:        $0.120 por imagen
  1024x1792 hd:        $0.120 por imagen

*/
// Uso:
async function sendMessageWithRetry(messages) {
    return makeAPICallWithRetry(() => api.sendMessage(messages));
}
