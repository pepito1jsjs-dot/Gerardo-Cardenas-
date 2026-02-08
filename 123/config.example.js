// ============================================
// CONFIGURACIÓN PARA DIFERENTES AMBIENTES
// ============================================

/**
 * Copia este archivo a un lugar donde puedas configurar
 * diferentes ambientes (desarrollo, testing, producción)
 */

module.exports = {
    // ============================================
    // DESARROLLO
    // ============================================
    development: {
        // Puerto local del servidor
        port: 3000,
        
        // URL del cliente (para CORS)
        clientURL: 'http://localhost:5500',
        
        // Claves API (serán cargadas desde .env)
        openai: {
            apiKey: process.env.OPENAI_API_KEY
        },
        
        // CORS relajado para desarrollo
        cors: {
            origin: ['http://localhost:5500', 'http://localhost:3000', 'http://127.0.0.1:5500'],
            credentials: true
        },
        
        // Sin rate limiting estricto en desarrollo
        rateLimit: {
            enabled: false
        },
        
        // Registrar todo en desarrollo
        logging: {
            level: 'debug'
        }
    },

    // ============================================
    // TESTING
    // ============================================
    testing: {
        port: 3001,
        
        clientURL: 'http://localhost:3001',
        
        openai: {
            apiKey: process.env.OPENAI_API_KEY || 'test-key'
        },
        
        cors: {
            origin: ['http://localhost:3001'],
            credentials: true
        },
        
        rateLimit: {
            windowMs: 15 * 60 * 1000,
            max: 1000 // Generoso para testing
        },
        
        logging: {
            level: 'info'
        }
    },

    // ============================================
    // PRODUCCIÓN
    // ============================================
    production: {
        // Cargar desde variable de entorno
        port: process.env.PORT || 3000,
        
        // Solo tu dominio
        clientURL: process.env.CLIENT_URL,
        
        openai: {
            apiKey: process.env.OPENAI_API_KEY
        },
        
        // CORS estricto
        cors: {
            origin: process.env.CLIENT_URL,
            credentials: true
        },
        
        // Rate limiting activo
        rateLimit: {
            enabled: true,
            windowMs: 15 * 60 * 1000, // 15 minutos
            max: 100 // 100 requests por IP
        },
        
        // Solo errores críticos
        logging: {
            level: 'error'
        }
    }
};

// ============================================
// EJEMPLO DE USO EN server.js
// ============================================

/*

const config = require('./config')[process.env.NODE_ENV || 'development'];
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

// Configurar CORS
app.use(cors(config.cors));

// Configurar rate limiting si está habilitado
if (config.rateLimit.enabled) {
    const limiter = rateLimit({
        windowMs: config.rateLimit.windowMs,
        max: config.rateLimit.max
    });
    app.use('/api/', limiter);
}

// Validar configuración
if (!config.openai.apiKey) {
    console.error('❌ ERROR: OPENAI_API_KEY no está configurada');
    process.exit(1);
}

// Usar la clave
const OPENAI_API_KEY = config.openai.apiKey;

app.listen(config.port, () => {
    console.log(`✅ Servidor en puerto ${config.port}`);
    console.log(`📍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
});

*/
