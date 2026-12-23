// Don't put any keys in code. See https://docs.stripe.com/keys-best-practices.
const environments = require('./environment')
const stripe = require('stripe')(environments.stripeSecretKey);



module.exports = stripe