// =========================================
// SERVIDOR SEGURO PARA MANEJAR APIs
// =========================================
// Este archivo contiene todas las claves y datos sensibles
// NO se ejecuta en el navegador, solo en el servidor

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

// Mercado Pago
const mercadopago = require("mercadopago");
const { createPaymentPreference, handleMercadoPagoWebhook } = require('./mercado-pago-utils');

const app = express();
const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Configurar Mercado Pago
if (process.env.MERCADO_PAGO_ACCESS_TOKEN) {
    mercadopago.configure({
        access_token: process.env.MERCADO_PAGO_ACCESS_TOKEN
    });
}

// Middleware
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5500', 'http://127.0.0.1:5500'],
    credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.static('.'));

// Validar que la clave exista
if (!OPENAI_API_KEY) {
    console.error('❌ ERROR: OPENAI_API_KEY no configurada en .env');
    process.exit(1);
}

// =========================================
// ENDPOINT: CHAT CON GPT
// =========================================
app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'Se requiere un array de mensajes' });
        }

        // Llamar a OpenAI (la clave está segura en el servidor)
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

        // Validar respuesta
        if (!response.ok) {
            console.error('OpenAI Error:', data);
            return res.status(response.status).json({ error: data.error?.message || 'Error en OpenAI' });
        }

        res.json(data);
    } catch (error) {
        console.error('Error en /api/chat:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
});

// =========================================
// ENDPOINT: GENERAR IMÁGENES CON DALL-E
// =========================================
app.post('/api/generate-image', async (req, res) => {
    try {
        const { prompt, n = 2, quality = 'hd', size = '1024x1024' } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Se requiere un prompt' });
        }

        // Validar número de imágenes (máximo 4)
        const numImages = Math.min(Math.max(parseInt(n) || 2, 1), 4);
        
        // Validar calidad (solo hd y standard)
        const validQuality = ['hd', 'standard'].includes(quality) ? quality : 'hd';
        
        // Validar tamaño
        const validSize = ['1024x1024', '1792x1024', '1024x1792'].includes(size) ? size : '1024x1024';

        const response = await fetch('https://api.openai.com/v1/images/generations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                prompt: prompt,
                n: numImages,
                size: validSize,
                quality: validQuality,
                model: 'dall-e-3'
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('DALL-E Error:', data);
            return res.status(response.status).json({ error: data.error?.message || 'Error en DALL-E' });
        }

        res.json(data);
    } catch (error) {
        console.error('Error en /api/generate-image:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
});

// =========================================
// ENDPOINT: HEALTH CHECK
// =========================================
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Servidor funcionando correctamente' });
});

// =========================================
// ENDPOINT: ACTIVAR PRUEBA GRATUITA
// =========================================
app.post('/api/activate-trial', (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({ error: 'Se requiere un userId' });
        }

        // En producción, aquí guardarías en una base de datos
        // Por ahora, simplemente confirmamos que se puede activar
        const startDate = new Date();
        const expiryDate = new Date(startDate.getTime() + 15 * 24 * 60 * 60 * 1000);

        res.json({
            success: true,
            message: 'Prueba gratuita activada',
            plan: 'trial',
            startDate: startDate.toISOString(),
            expiryDate: expiryDate.toISOString()
        });
    } catch (error) {
        console.error('Error en /api/activate-trial:', error);
        res.status(500).json({ error: 'Error del servidor' });
    }
});

// =========================================
// ENDPOINT: PROCESAR PAGO
// =========================================
app.post('/api/process-payment', (req, res) => {
    try {
        const { userId, planType, amount } = req.body;

        if (!userId || !planType || !amount) {
            return res.status(400).json({ error: 'Parámetros faltantes' });
        }

        // Validar plan
        const validPlans = {
            'premium-15': { price: 69, days: 15 },
            'premium-month': { price: 159, days: 30 }
        };

        if (!validPlans[planType]) {
            return res.status(400).json({ error: 'Plan inválido' });
        }

        // Validar monto
        if (amount !== validPlans[planType].price) {
            return res.status(400).json({ error: 'Monto incorrecto' });
        }

        // En producción, aquí procesarías el pago con Stripe, PayPal, etc.
        // Por ahora, solo confirmamos

        const startDate = new Date();
        const days = validPlans[planType].days;
        const expiryDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);

        res.json({
            success: true,
            message: `Pago de $${amount} procesado correctamente`,
            plan: planType,
            startDate: startDate.toISOString(),
            expiryDate: expiryDate.toISOString()
        });
    } catch (error) {
        console.error('Error en /api/process-payment:', error);
        res.status(500).json({ error: 'Error al procesar pago' });
    }
});

// =========================================
// MERCADO PAGO - ENDPOINTS
// =========================================

// POST /api/create-mercado-pago-preference
app.post('/api/create-mercado-pago-preference', async (req, res) => {
    try {
        const { planType, userId, userEmail } = req.body;

        if (!planType || !userId) {
            return res.status(400).json({ error: 'Parámetros faltantes' });
        }

        // Validar plan
        const validPlans = {
            'premium-15': { title: 'Premium 15 días', price: 69, days: 15 },
            'premium-month': { title: 'Premium Mensual', price: 159, days: 30 }
        };

        if (!validPlans[planType]) {
            return res.status(400).json({ error: 'Plan inválido' });
        }

        const plan = validPlans[planType];

        const preference = {
            items: [
                {
                    title: plan.title,
                    description: `Acceso ${plan.title.toLowerCase()} a DomainIA`,
                    unit_price: plan.price,
                    quantity: 1,
                    currency_id: 'ARS'
                }
            ],
            external_reference: `${userId}-${planType}-${Date.now()}`,
            payer: {
                email: userEmail || 'usuario@example.com'
            },
            back_urls: {
                success: `${process.env.CLIENT_URL || 'http://localhost:5500'}/payment/success`,
                failure: `${process.env.CLIENT_URL || 'http://localhost:5500'}/payment/failure`,
                pending: `${process.env.CLIENT_URL || 'http://localhost:5500'}/payment/pending`
            },
            auto_return: 'approved',
            notification_url: `${process.env.WEBHOOK_URL || 'http://localhost:3000'}/webhook/mercado-pago`
        };

        logger.info(`Creando preferencia MP para usuario ${userId}, plan ${planType}`);

        const response = await mercadopago.preference.create(preference);

        res.json({
            success: true,
            preferenceId: response.body.id,
            initPoint: response.body.init_point,
            sandboxInitPoint: response.body.sandbox_init_point
        });

    } catch (error) {
        logger.error('Error creando preferencia MP: ' + error.message);
        res.status(500).json({ error: 'Error al crear preferencia de pago' });
    }
});

// POST /webhook/mercado-pago
// Este endpoint recibe notificaciones de Mercado Pago
app.post('/webhook/mercado-pago', async (req, res) => {
    try {
        const notification = req.body;

        // Mercado Pago envía notificaciones con estructura específica
        if (notification.type === 'payment') {
            // Obtener detalles del pago
            const paymentId = notification.data.id;
            
            // Query a Mercado Pago para obtener datos del pago
            mercadopago.payment.findById(paymentId).then(payment => {
                const paymentData = payment.body;
                const status = paymentData.status;
                const externalRef = paymentData.external_reference;

                logger.info(`Pago ${paymentId}: ${status}`);

                // Verificar que el pago fue aprobado
                if (status === 'approved') {
                    const [userId, planType] = externalRef.split('-');
                    
                    // Aquí activarías la suscripción en tu base de datos
                    logger.info(`✅ Pago confirmado para usuario ${userId}, plan ${planType}`);
                    
                    // TODO: Guardar en base de datos
                    // await activateSubscriptionInDB(userId, planType);
                }
            }).catch(error => {
                logger.error('Error obteniendo detalles del pago: ' + error.message);
            });
        }

        // Siempre responder 200 OK a Mercado Pago
        res.json({ success: true });

    } catch (error) {
        logger.error('Error en webhook MP: ' + error.message);
        // Siempre responder 200 para que MP no reintente
        res.json({ success: true });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`✅ Servidor seguro ejecutándose en http://localhost:${PORT}`);
    console.log(`📍 Asegúrate de que OPENAI_API_KEY está en .env`);
});
