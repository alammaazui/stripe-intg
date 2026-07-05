// // server.js — Your Express backend

// // Step 1: Load environment variables from .env file
// require('dotenv').config();

// // Step 2: Import required modules
// const cors = require('cors');
// const express = require('express');
// const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);
// const path    = require('path');
// const bodyParser = require('body-parser'); 
// // Step 3: Create Express app
// const app  = express();
// const PORT = process.env.PORT || 3000;
// // app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ extended: true }));
// // Serve static files from 'public' folder (HTML, CSS, JS)
// app.use(express.static('public'));
// // ─────────────────────────────────────────────────────────────────
// // MIDDLEWARE SETUP
// // ─────────────────────────────────────────────────────────────────
// app.use(cors('*'))
// // Parse JSON request bodies (for API routes)


// app.use((req, res, next) => {
//   if (req.originalUrl === '/webhook') {
//     next(); // skip json parsing for webhook
//   } else {
//     express.json()(req, res, next);
//   }
// });



// // ─────────────────────────────────────────────────────────────────
// // ROUTE 1: Serve the homepage
// // ─────────────────────────────────────────────────────────────────
// app.get('/', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'index.html'));
// });

// // ─────────────────────────────────────────────────────────────────
// // ROUTE 2: Provide publishable key to frontend
// // This is SAFE — publishable key can be exposed to browser
// // ─────────────────────────────────────────────────────────────────
// app.get('/config', (req, res) => {
//   res.json({ publishableKey: process.env.STRIPE_PUBLISHABLE_KEY });
// });

// // ─────────────────────────────────────────────────────────────────
// // ROUTE 3: Create a Payment Intent
// // This is where the real payment logic lives on your server
// // ─────────────────────────────────────────────────────────────────

// app.post('/create-payment-intent', async (req, res) => {
//   try {
//     const { amount, currency } = req.body;

//     // IMPORTANT: Stripe amounts are in the smallest currency unit
//     // For USD: $10.00 = 1000 cents
//     // For PKR: Rs 1000 = 100000 paisa
//     const paymentIntent = await stripe.paymentIntents.create({
//       amount: amount,     // Amount in smallest unit (cents/paisa)
//       currency: currency, // e.g. 'usd', 'pkr', 'gbp'
//       automatic_payment_methods: {
//         enabled: true,    // Let Stripe handle payment method types
//       },
//     });

//     // Send client_secret back to frontend
//     // The frontend uses this to complete the payment
//     res.json({ clientSecret: paymentIntent.client_secret });

//   } catch (error) {
//     // Always return a proper error response
//     console.error('Error creating payment intent:', error.message);
//     res.status(500).json({ error: error.message });
//   }
// });

// // ─────────────────────────────────────────────────────────────────
// // ROUTE 4: Webhook endpoint (Stripe notifies you of payment events)
// // CRITICAL: Must use raw body parser — NOT express.json()
// // ─────────────────────────────────────────────────────────────────
// app.post('/webhook', express.raw({ type: 'application/json' }),
//     // Raw body required for signature check
//   async (req, res) => {
//     const sig = req.headers['stripe-signature'];
//     let event;

//     try {
//       // Verify the webhook is genuinely from Stripe
//       event = stripe.webhooks.constructEvent(
//         req.body,
//         sig,
//         process.env.STRIPE_WEBHOOK_SECRET  // Get this from Stripe CLI or Dashboard
//       );
//     } catch (err) {
//       console.error('Webhook signature verification failed:', err.message);
//       return res.status(400).send(`Webhook Error: ${err.message}`);
//     }

//     // Handle different event types
//     switch (event.type) {
//       case 'payment_intent.succeeded':
//         const paymentIntent = event.data.object;
//         console.log('Payment succeeded:', paymentIntent.id);
//         // TODO: Fulfill your order here (update database, send email, etc.)
//         break;

//       case 'payment_intent.payment_failed':
//         const failedPayment = event.data.object;
//         console.log('Payment failed:', failedPayment.id);
//         // TODO: Notify customer of failure
//         break;

//       default:
//         console.log(`Unhandled event type: ${event.type}`);
//     }

//     // Always return 200 to acknowledge receipt
//     res.json({ received: true });
//   }
// );



// app.get('/payment/:id', async (req, res) => {
//   try {
//     const paymentIntent = await stripe.paymentIntents.retrieve(req.params.id);
//     res.json(paymentIntent);
//   } catch (err) {
//     res.status(404).json({ error: err.message });
//   }
// });

// // Generate a shareable payment link
// app.post('/create-payment-link', async (req, res) => {
//   try {
//     // const { amount, currency = 'usd', productName } = req.body;
//     let currency = 'usd'
//     // Step 1: Create a Product
//     const product = await stripe.products.create({
//       name: 'productName' || 'Payment',
//     });

//     // Step 2: Create a Price linked to that product
//     const price = await stripe.prices.create({
//       unit_amount: 100,   // in cents
//       currency,
//       product: product.id,
//     });

//     // Step 3: Create the Payment Link
//     const paymentLink = await stripe.paymentLinks.create({
//       line_items: [{ price: price.id, quantity: 1 }],
//       after_completion: {
//         type: 'redirect',
//         redirect: { url: 'http://localhost:3000/success.html' },
//       },
//     });

//     res.json({ url: paymentLink.url });

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });
// // ─────────────────────────────────────────────────────────────────
// // START SERVER
// // ─────────────────────────────────────────────────────────────────
// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
//   console.log('Test mode: Using Stripe test keys');
// });
