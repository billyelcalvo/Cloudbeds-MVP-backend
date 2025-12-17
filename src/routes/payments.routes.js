const express = require('express');
const Stripe = require('stripe');

const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

router.post('/create-payment-intent', async (req, res) => {
    try {
        const { amount, currency = 'usd', metadata = {} } = req.body;
        const paymentAmount = amount && Number.isInteger(amount) && amount > 0
            ? amount
            : 1000;

        const paymentIntent = await stripe.paymentIntents.create({
            amount: paymentAmount,
            currency: currency,
            automatic_payment_methods: {
                enabled: true,
            },
            metadata: {
                ...metadata,
                created_by: 'backend_so'
            }
        });

        res.json({
            success: true,
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
            amount: paymentAmount,
            currency: currency
        });

    } catch (error) {
        console.error('Error creating payment intent:', error.message);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
