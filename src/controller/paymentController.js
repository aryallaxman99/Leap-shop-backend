const { z } = require('zod')
const { createPaymentIntent } = require('../services/paymentService')

const createIntentSchema = z.object({
    amount: z.number().int().positive(),   // in smallest currency unit (e.g. cents)
    currency: z.string().min(3).max(3).default('usd'),
    paymentMethodId: z.string().min(1),    // pm_xxx from Stripe.js on the frontend
})

const createIntent = async (req, res) => {
    const payload = createIntentSchema.parse(req.body)

    const result = await createPaymentIntent(req.currentUserId, payload)

    res.status(200).json({
        success: true,
        message: 'Payment intent created',
        data: result,
    })
}

module.exports = { createIntent }
