// =========================================
// INTEGRACIÓN MERCADO PAGO
// =========================================
// Este archivo contiene la integración segura con Mercado Pago
// El usuario NUNCA ve credenciales sensibles

const mercadopago = require("mercadopago");

// Configurar Mercado Pago con el Access Token
mercadopago.configure({
    access_token: process.env.MERCADO_PAGO_ACCESS_TOKEN
});

// =========================================
// CREAR PREFERENCIA DE PAGO
// =========================================
async function createPaymentPreference(planType, userId) {
    const plans = {
        'premium-15': {
            title: 'Premium 15 días',
            price: 69,
            description: 'Acceso premium por 15 días'
        },
        'premium-month': {
            title: 'Premium Mensual',
            price: 159,
            description: 'Acceso premium por 30 días'
        }
    };

    const plan = plans[planType];
    
    if (!plan) {
        throw new Error('Plan inválido');
    }

    const preference = {
        items: [
            {
                title: plan.title,
                description: plan.description,
                unit_price: plan.price,
                quantity: 1,
                currency_id: 'ARS' // Peso argentino (ajustar a tu moneda)
            }
        ],
        external_reference: `${userId}-${planType}-${Date.now()}`,
        payer: {
            email: 'usuario@example.com' // Se pasa desde el frontend
        },
        // URLs de redirección después del pago
        back_urls: {
            success: `${process.env.CLIENT_URL}/payment/success`,
            failure: `${process.env.CLIENT_URL}/payment/failure`,
            pending: `${process.env.CLIENT_URL}/payment/pending`
        },
        // Redirigir automáticamente después del pago
        auto_return: 'approved',
        notification_url: process.env.WEBHOOK_URL
    };

    return preference;
}

// =========================================
// PROCESAR WEBHOOK DE MERCADO PAGO
// =========================================
async function handleMercadoPagoWebhook(req) {
    try {
        const notification = req.body;

        console.log('Webhook Mercado Pago recibido:', notification);

        // Si es un pago aprobado
        if (notification.type === 'payment') {
            const paymentId = notification.data.id;

            // Obtener detalles del pago
            const payment = await mercadopago.payment.findById(paymentId);
            
            console.log('Pago procesado:', payment.body);

            // Verificar que el pago fue aprobado
            if (payment.body.status === 'approved') {
                const externalRef = payment.body.external_reference;
                const [userId, planType] = externalRef.split('-');

                // Activar la suscripción
                // await activateSubscriptionInDatabase(userId, planType);

                console.log(`✅ Pago confirmado para usuario ${userId}, plan ${planType}`);
                return { success: true };
            }
        }

        return { success: true };
    } catch (error) {
        console.error('Error en webhook:', error);
        throw error;
    }
}

module.exports = {
    createPaymentPreference,
    handleMercadoPagoWebhook
};
