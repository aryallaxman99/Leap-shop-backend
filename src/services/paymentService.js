const stripe = require('../config/stripe')
const User = require('../models/userModal')
const ServerError = require('../utils/serverError')

const getOrCreateStripeCustomer = async (user) => {
    if (user.stripeCustomerId) {
        return user.stripeCustomerId
    }

    const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        phone: user.phoneNumber || undefined,
    })

    await User.findByIdAndUpdate(user._id, { stripeCustomerId: customer.id })

    return customer.id
}

const createPaymentIntent = async (userId, { amount, currency = 'usd', paymentMethodId }) => {
    const user = await User.findById(userId)
    if (!user) throw new ServerError('User not found', 404)

    const customerId = await getOrCreateStripeCustomer(user)

    // Attach payment method to customer so it can be reused / confirmed server-side
    try {
        await stripe.paymentMethods.attach(paymentMethodId, { customer: customerId })
    } catch (err) {
        // Already attached — safe to ignore
        if (err?.code !== 'payment_method_already_attached') throw err
    }

    const paymentIntent = await stripe.paymentIntents.create({
        amount,           // smallest currency unit, e.g. cents for USD
        currency,
        customer: customerId,
        payment_method: paymentMethodId,
        confirm: true,    // charge immediately
        off_session: false,
        return_url: 'https://your-site.com/payment/return', // required for some 3DS flows
    })

    return {
        paymentIntentId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret,
        status: paymentIntent.status,
    }
}

module.exports = { createPaymentIntent }
