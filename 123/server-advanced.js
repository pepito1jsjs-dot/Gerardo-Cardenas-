// ============================================
// SERVIDOR COMPLETO CON MEJORES PRÁCTICAS
// ============================================
// Este es un ejemplo avanzado que incluye:
// - Validación
// - Rate limiting
// - Logging
// - Manejo de errores
// - HTTPS en production

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// ============================================
// VALIDAR CONFIGURACIÓN
// ============================================
if (!OPENAI_API_KEY) {
    console.error('❌ ERROR: OPENAI_API_KEY no configurada en .env');
    process.exit(1);
}

// ============================================
// LOGGING
// ============================================
const logger = {
    info: (msg) => console.log(`[INFO] ${new Date().toISOString()} - ${msg}`),
    error: (msg) => console.error(`[ERROR] ${new Date().toISOString()} - ${msg}`),
    warn: (msg) => console.warn(`[WARN] ${new Date().toISOString()} - ${msg}`)
};

// ============================================
// MIDDLEWARE
// ============================================

// CORS
const allowedOrigins = NODE_ENV === 'production'
    ? [process.env.CLIENT_URL || 'https://tu-dominio.com']
    : ['http://localhost:5500', 'http://localhost:3000', 'http://127.0.0.1:5500'];

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.static('.'));

// Logging
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path} - IP: ${req.ip}`);
    next();
});

// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // máximo 100 requests
    message: {error: 'Demasiadas solicitudes. Intenta más tarde.'},
    standardHeaders: false,
    legacyHeaders: false,
});

if (NODE_ENV === 'production') {
    app.use('/api/', limiter);
}

// HTTPS redirect en producción
if (NODE_ENV === 'production') {
    app.use((req, res, next) => {
        if (req.header('x-forwarded-proto') !== 'https') {
            res.redirect(`https://${req.header('host')}${req.url}`);
        } else {
            next();
        }
    });
}

// ============================================
// VALIDACIÓN
// ============================================
function validateChatMessages(messages) {
    if (!Array.isArray(messages)) {
        throw new Error('messages debe ser un array');
    }
    
    if (messages.length === 0) {
        throw new Error('messages no puede estar vacío');
    }
    
    for (let msg of messages) {
        if (!msg.role || !msg.content) {
            throw new Error('Cada mensaje debe tener role y content');
        }
        
        if (typeof msg.content !== 'string') {
            throw new Error('El contenido debe ser texto');
        }
        
        if (msg.content.length > 4000) {
            throw new Error('Mensaje muy largo (máximo 4000 caracteres)');
        }
        
        // Validaciones de seguridad básicas
        if (/<script|javascript:|onerror|onclick/i.test(msg.content)) {
            throw new Error('Mensaje contiene caracteres no permitidos');
        }
    }
    
    return messages;
}

function validateImagePrompt(prompt) {
    if (typeof prompt !== 'string') {
        throw new Error('prompt debe ser texto');
    }
    
    if (prompt.trim().length === 0) {
        throw new Error('prompt no puede estar vacío');
    }
    
    if (prompt.length > 500) {
        throw new Error('prompt muy largo (máximo 500 caracteres)');
    }
    
    return prompt.trim();
}

// ============================================
// ENDPOINTS
// ============================================

// POST /api/chat
app.post('/api/chat', async (req, res) => {
    try {
        const messages = validateChatMessages(req.body.messages);
        logger.info('Chat request: ' + messages.length + ' mensajes');

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: messages,
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (!response.ok) {
            logger.error(`OpenAI error: ${data.error?.message}`);
            return res.status(response.status).json({
                error: data.error?.message || 'Error en OpenAI'
            });
        }

        logger.info('Chat completado exitosamente');
        res.json(data);

    } catch (error) {
        logger.error('Chat error: ' + error.message);
        
        // No exponer detalles en producción
        const message = NODE_ENV === 'production'
            ? 'Error del servidor'
            : error.message;
            
        res.status(400).json({ error: message });
    }
});

// POST /api/generate-image
app.post('/api/generate-image', async (req, res) => {
    try {
        const prompt = validateImagePrompt(req.body.prompt);
        logger.info('Image generation request: ' + prompt);

        const response = await fetch('https://api.openai.com/v1/images/generations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                prompt: prompt,
                n: 1,
                size: '512x512',
                quality: 'standard'
            })
        });

        const data = await response.json();

        if (!response.ok) {
            logger.error(`DALL-E error: ${data.error?.message}`);
            return res.status(response.status).json({
                error: data.error?.message || 'Error en DALL-E'
            });
        }

        logger.info('Image generated successfully');
        res.json(data);

    } catch (error) {
        logger.error('Image generation error: ' + error.message);
        
        const message = NODE_ENV === 'production'
            ? 'Error del servidor'
            : error.message;
            
        res.status(400).json({ error: message });
    }
});

// GET /api/health
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        memory: process.memoryUsage(),
        uptime: process.uptime()
    });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores global
app.use((err, req, res, next) => {
    logger.error('Unhandled error: ' + err.message);
    res.status(500).json({
        error: NODE_ENV === 'production' ? 'Error interno del servidor' : err.message
    });
});

// ============================================
// INICIAR SERVIDOR
// ============================================
app.listen(PORT, () => {
    logger.info(`✅ Servidor iniciado`);
    logger.info(`📍 Puerto: ${PORT}`);
    logger.info(`🌍 Ambiente: ${NODE_ENV}`);
    logger.info(`🔐 OPENAI_API_KEY: ${OPENAI_API_KEY.substring(0, 10)}...`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM recibido. Cerrando servidor...');
    process.exit(0);
});

process.on('SIGINT', () => {
    logger.info('SIGINT recibido. Cerrando servidor...');
    process.exit(0);
});
