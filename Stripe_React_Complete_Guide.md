# Stripe Payment Integration — React.js Complete Guide

> **For students learning React.js + Stripe from scratch.**
> Covers account setup, project structure, full code, flow diagrams, testing, and production checklist.

---

## Table of Contents

1. [What is Stripe?](#1-what-is-stripe)
2. [Why Stripe for React Students?](#2-why-stripe-for-react-students)
3. [Account Creation — Step by Step](#3-account-creation--step-by-step)
4. [How the Payment Flow Works](#4-how-the-payment-flow-works)
5. [Project Setup](#5-project-setup)
6. [Folder Structure](#6-folder-structure)
7. [Backend — Express.js Server](#7-backend--expressjs-server)
8. [Frontend — React Components](#8-frontend--react-components)
9. [Running the App](#9-running-the-app)
10. [Testing with Test Cards](#10-testing-with-test-cards)
11. [Common Errors & Fixes](#11-common-errors--fixes)
12. [Going Live Checklist](#12-going-live-checklist)
13. [Quick Reference](#13-quick-reference)

---

## 1. What is Stripe?

Stripe is a **payment processing platform** that lets you accept credit/debit cards, wallets (Apple Pay, Google Pay), and more. It handles all the complex, sensitive parts of payments — card data never touches your server.

Stripe gives you:
- A clean **REST API** and official SDKs
- A **React library** (`@stripe/react-stripe-js`) built specifically for React
- A **test mode** so you can build and test without real money
- A **dashboard** to see every payment in real time

---

## 2. Why Stripe for React Students?

| Feature | Stripe | PayPal |
|---|---|---|
| React Library | ✅ Official `@stripe/react-stripe-js` | ❌ No official React SDK |
| API Design | ✅ Modern, consistent REST | ⚠️ Older, mixed v1/v2 |
| Test Mode | ✅ Built-in, no extra signup | ⚠️ Separate sandbox account |
| Docs Quality | ✅ Excellent, React examples | ⚠️ Hard to navigate |
| Hooks Support | ✅ `useStripe`, `useElements` | ❌ None |
| Debugging | ✅ Real-time dashboard + CLI | ⚠️ Clunky sandbox dashboard |
| npm packages | `stripe` + `@stripe/react-stripe-js` | Multiple unofficial packages |

**Bottom line:** Stripe was built with React developers in mind. The `useStripe()` and `useElements()` hooks make integration feel natural.

---

## 3. Account Creation — Step by Step

### Step 1 — Register

1. Go to **https://stripe.com**
2. Click **"Start now"** (top right)
3. Fill in the form:
   - Email address (must be valid — you'll verify it)
   - Full name
   - Password (8+ characters)
   - Country
4. Click **"Create account"**
5. Check your inbox and click the **verification link**

> **Student tip:** You don't need a registered business. A personal account works fine for test mode — which is all you need while learning.

---

### Step 2 — Complete Your Profile

1. After email verification, Stripe asks what you want to build — select **"Start developing"**
2. Choose **"Website/app"** as your platform
3. You can **skip business verification** for now — test mode works without it
4. You'll land on the **Stripe Dashboard**

---

### Step 3 — Get Your API Keys

1. In the Stripe Dashboard, click **"Developers"** in the left sidebar
2. Click **"API Keys"**
3. You'll see two keys:

| Key | Prefix | Where to use |
|---|---|---|
| Publishable Key | `pk_test_...` | Frontend React code (safe to expose) |
| Secret Key | `sk_test_...` | Backend Express only (NEVER expose) |

4. Click **"Reveal test key"** to see your Secret Key
5. Copy both keys — you'll put them in a `.env` file

> ⚠️ **CRITICAL SECURITY RULE:** Your Secret Key (`sk_test_...`) must **NEVER** appear in your React code, never be committed to GitHub, and never be shared. If you accidentally expose it — go to Dashboard → Developers → API Keys and **roll (regenerate)** the key immediately.

---

### Step 4 — Install Stripe CLI

The Stripe CLI lets you test webhooks on your local machine.

**Mac:**
```bash
brew install stripe/stripe-cli/stripe
```

**Windows:** Download the installer from https://stripe.com/docs/stripe-cli

**Linux:**
```bash
# Add the Stripe CLI repository and install
sudo apt-get install stripe
```

**Login after installing:**
```bash
stripe login
# Opens browser — click "Allow access"
```

---

## 4. How the Payment Flow Works

Understanding this flow is essential before writing any code.

```
CUSTOMER (React App)         YOUR SERVER (Express)        STRIPE SERVERS
       │                             │                          │
       │  1. Load checkout page      │                          │
       │────────────────────────────>│                          │
       │                             │                          │
       │  2. POST /create-payment-intent                        │
       │────────────────────────────>│                          │
       │                             │  3. stripe.paymentIntents.create()
       │                             │─────────────────────────>│
       │                             │  4. Returns client_secret│
       │                             │<─────────────────────────│
       │  5. { clientSecret }        │                          │
       │<────────────────────────────│                          │
       │                             │                          │
       │  6. Render <PaymentElement> │                          │
       │  (Stripe's secure card UI)  │                          │
       │                             │                          │
       │  7. Customer fills card     │                          │
       │  8. stripe.confirmPayment() │                          │
       │─────────────────────────────────────────────────────── >
       │                             │                          │
       │  9. Payment result          │                          │
       │<─────────────────────────────────────────────────────── 
       │                             │                          │
       │                             │  10. Webhook event fired │
       │                             │<─────────────────────────│
       │                             │  11. Fulfill order here  │
```

### Key concepts

| Concept | Explanation |
|---|---|
| **PaymentIntent** | A Stripe object representing a payment attempt. Created on your server. |
| **client_secret** | A temporary token returned by PaymentIntent. Used by your React app to confirm the payment. |
| **`<PaymentElement>`** | A React component from Stripe that renders the secure card input. Stripe hosts the sensitive parts. |
| **Webhook** | An HTTP POST Stripe sends to your server when a payment event happens. Use this to fulfill orders. |
| **Test Mode** | All `sk_test_` and `pk_test_` keys operate in test mode — no real money moves. |

---

## 5. Project Setup

This project has two parts:
- **`/server`** — Express.js backend (handles Stripe API calls)
- **`/client`** — React frontend (renders the checkout UI)

### Install everything

```bash
# 1. Create project root
mkdir stripe-react-app
cd stripe-react-app

# 2. Setup Express backend
mkdir server
cd server
npm init -y
npm install express stripe dotenv cors
npm install --save-dev nodemon
cd ..

# 3. Setup React frontend
npx create-react-app client
cd client
npm install @stripe/react-stripe-js @stripe/stripe-js axios
cd ..
```

### Environment files

**`server/.env`** — Backend secrets (never commit this):
```env
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
PORT=4000
```

**`client/.env`** — React environment (never commit this):
```env
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
REACT_APP_API_URL=http://localhost:4000
```

**`server/.gitignore`:**
```
node_modules/
.env
```

**`client/.gitignore`** (already created by create-react-app, but verify):
```
node_modules/
.env
build/
```

> **React `.env` rule:** All custom environment variables in a React app **must** start with `REACT_APP_`. If you name it `SECRET_KEY`, React will ignore it.

---

## 6. Folder Structure

```
stripe-react-app/
│
├── server/                         ← Express backend
│   ├── .env                        ← Secret keys (never commit)
│   ├── .gitignore
│   ├── package.json
│   └── server.js                   ← Main server file
│
└── client/                         ← React frontend
    ├── .env                        ← Publishable key (never commit)
    ├── package.json
    └── src/
        ├── index.js                ← React entry point
        ├── App.js                  ← Root component
        └── components/
            ├── CheckoutForm.js     ← Stripe payment form
            ├── CheckoutPage.js     ← Page that wraps the form
            └── SuccessPage.js      ← Shown after payment
```

---

## 7. Backend — Express.js Server

Create `server/server.js`:

```javascript
// server/server.js

// ALWAYS load dotenv first — before anything else
require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app  = express();
const PORT = process.env.PORT || 4000;

// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE
// ─────────────────────────────────────────────────────────────────────────────

// Allow React (running on port 3000) to call this server
app.use(cors({ origin: 'http://localhost:3000' }));

// Parse JSON bodies — BUT exclude the webhook route (it needs raw body)
app.use((req, res, next) => {
  if (req.originalUrl === '/webhook') {
    next(); // Skip JSON parsing for webhook
  } else {
    express.json()(req, res, next);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// ROUTE 1: Health check
// ─────────────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'Stripe server is running', mode: 'test' });
});

// ─────────────────────────────────────────────────────────────────────────────
// ROUTE 2: Create Payment Intent
//
// React calls this route to start a payment.
// This route creates a PaymentIntent in Stripe and returns the client_secret.
// The client_secret is what React needs to confirm the payment.
// ─────────────────────────────────────────────────────────────────────────────
app.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'usd' } = req.body;

    // Validate the amount
    if (!amount || amount < 50) {
      return res.status(400).json({
        error: 'Amount must be at least 50 (cents). Example: $1.00 = 100'
      });
    }

    // Create the PaymentIntent
    // amount is in the SMALLEST currency unit:
    //   USD:  $10.00  → 1000  (cents)
    //   GBP:  £10.00  → 1000  (pence)
    //   PKR:  ₨1000   → 100000 (paisa) — but PKR is a zero-decimal currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: {
        enabled: true, // Stripe auto-detects best payment method for the user
      },
    });

    // Return the client_secret to React
    res.json({ clientSecret: paymentIntent.client_secret });

  } catch (error) {
    console.error('PaymentIntent error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// ROUTE 3: Webhook
//
// Stripe calls this route when a payment event happens (success, failure, etc.)
// CRITICAL: Must use raw body — express.raw() not express.json()
// This is how you confirm payment on the server and fulfill orders.
// ─────────────────────────────────────────────────────────────────────────────
app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    // Verify the event actually came from Stripe (not a fake request)
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle different payment events
  switch (event.type) {
    case 'payment_intent.succeeded':
      const pi = event.data.object;
      console.log(`✅ Payment succeeded: ${pi.id} — Amount: ${pi.amount} ${pi.currency}`);
      // TODO: Mark order as paid in your database
      // TODO: Send confirmation email to customer
      // TODO: Trigger shipping / access grant / etc.
      break;

    case 'payment_intent.payment_failed':
      const failedPi = event.data.object;
      console.log(`❌ Payment failed: ${failedPi.id}`);
      const failureMsg = failedPi.last_payment_error?.message;
      console.log('Failure reason:', failureMsg);
      // TODO: Notify customer of failure
      break;

    case 'payment_intent.created':
      console.log(`🔔 PaymentIntent created: ${event.data.object.id}`);
      break;

    default:
      console.log(`Unhandled event: ${event.type}`);
  }

  // Always return 200 to tell Stripe you received the event
  res.json({ received: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔑 Using key: ${process.env.STRIPE_SECRET_KEY?.substring(0, 12)}...`);
});
```

Update `server/package.json` scripts:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

---

## 8. Frontend — React Components

### 8.1 — App.js (Root Component with Router)

Install react-router-dom if you haven't:

```bash
cd client
npm install react-router-dom
```

```jsx
// client/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CheckoutPage from './components/CheckoutPage';
import SuccessPage from './components/SuccessPage';

function App() {
  return (
    <Router>
      <div style={{ fontFamily: 'Arial, sans-serif' }}>
        <Routes>
          <Route path="/"        element={<CheckoutPage />} />
          <Route path="/success" element={<SuccessPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
```

---

### 8.2 — CheckoutPage.js (Loads Stripe + Wraps the Form)

This is the page that:
1. Calls your Express server to create a PaymentIntent
2. Gets back the `clientSecret`
3. Passes it to Stripe's `<Elements>` provider
4. Renders `<CheckoutForm>` inside the provider

```jsx
// client/src/components/CheckoutPage.js
import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from './CheckoutForm';
import axios from 'axios';

// ─────────────────────────────────────────────────────────────────────────────
// Load Stripe OUTSIDE of the component.
// This is important — calling loadStripe() inside a component
// would re-load Stripe on every render, which is slow and causes errors.
// ─────────────────────────────────────────────────────────────────────────────
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '40px',
    width: '100%',
    maxWidth: '480px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
  },
  header: {
    marginBottom: '8px',
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  product: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    background: '#f8f9ff',
    borderRadius: '10px',
    marginBottom: '24px',
    border: '1px solid #e8e8f0',
  },
  price: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#635bff',
  },
  loading: {
    textAlign: 'center',
    color: '#635bff',
    padding: '40px 0',
  },
  error: {
    background: '#fff5f5',
    border: '1px solid #fed7d7',
    color: '#c53030',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
  },
};

function CheckoutPage() {
  const [clientSecret, setClientSecret] = useState('');
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');

  // Amount in cents — $29.99 = 2999
  const AMOUNT   = 2999;
  const CURRENCY = 'usd';

  useEffect(() => {
    // Call Express server to create a PaymentIntent
    const createPaymentIntent = async () => {
      try {
        const res = await axios.post(
          `${process.env.REACT_APP_API_URL}/create-payment-intent`,
          { amount: AMOUNT, currency: CURRENCY }
        );
        setClientSecret(res.data.clientSecret);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to initialize payment. Check your server.');
      } finally {
        setLoading(false);
      }
    };

    createPaymentIntent();
  }, []); // Runs once when the component mounts

  // Stripe Elements appearance options
  const appearance = {
    theme: 'stripe', // Options: 'stripe', 'night', 'flat'
    variables: {
      colorPrimary: '#635bff',
      colorBackground: '#ffffff',
      colorText: '#1a1a2e',
      fontFamily: 'Arial, sans-serif',
      borderRadius: '8px',
    },
  };

  // Options passed to <Elements>
  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.header}>Complete Purchase</h1>

        {/* Product summary */}
        <div style={styles.product}>
          <div>
            <div style={{ fontWeight: '600', color: '#333' }}>Premium React Course</div>
            <div style={{ fontSize: '13px', color: '#888', marginTop: '2px' }}>
              Lifetime access • Certificate included
            </div>
          </div>
          <div style={styles.price}>${(AMOUNT / 100).toFixed(2)}</div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {loading ? (
          <div style={styles.loading}>
            <div>Loading payment form...</div>
          </div>
        ) : clientSecret ? (
          // ─────────────────────────────────────────────────────────────────
          // <Elements> is the Stripe context provider.
          // It MUST wrap any component that uses useStripe() or useElements().
          // It MUST receive a valid clientSecret via the options prop.
          // ─────────────────────────────────────────────────────────────────
          <Elements stripe={stripePromise} options={options}>
            <CheckoutForm amount={AMOUNT} />
          </Elements>
        ) : null}
      </div>
    </div>
  );
}

export default CheckoutPage;
```

---

### 8.3 — CheckoutForm.js (The Actual Payment Form)

This component uses two Stripe hooks:
- `useStripe()` — gives you access to the Stripe object
- `useElements()` — gives you access to the mounted payment element

```jsx
// client/src/components/CheckoutForm.js
import React, { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';

const styles = {
  button: {
    width: '100%',
    padding: '14px',
    background: '#635bff',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '20px',
    transition: 'background 0.2s',
  },
  buttonDisabled: {
    background: '#aaa',
    cursor: 'not-allowed',
  },
  buttonProcessing: {
    background: '#4c45cc',
  },
  success: {
    background: '#d4edda',
    color: '#155724',
    border: '1px solid #c3e6cb',
    padding: '14px',
    borderRadius: '8px',
    marginTop: '16px',
    textAlign: 'center',
  },
  error: {
    background: '#fff5f5',
    color: '#c53030',
    border: '1px solid #fed7d7',
    padding: '14px',
    borderRadius: '8px',
    marginTop: '16px',
  },
  spinner: {
    display: 'inline-block',
    width: '16px',
    height: '16px',
    border: '2px solid #ffffff40',
    borderTopColor: '#ffffff',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    marginRight: '8px',
    verticalAlign: 'middle',
  },
};

function CheckoutForm({ amount }) {
  // ─────────────────────────────────────────────────────────────────────────
  // useStripe() and useElements() ONLY work inside a component
  // that is wrapped by <Elements>. They return null if used outside.
  // ─────────────────────────────────────────────────────────────────────────
  const stripe   = useStripe();
  const elements = useElements();

  const [message,    setMessage]    = useState('');
  const [isError,    setIsError]    = useState(false);
  const [isSuccess,  setIsSuccess]  = useState(false);
  const [isLoading,  setIsLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // stripe and elements are null until Stripe.js has loaded
    if (!stripe || !elements) {
      setMessage('Stripe is still loading. Please wait a moment and try again.');
      setIsError(true);
      return;
    }

    setIsLoading(true);
    setMessage('');
    setIsError(false);

    // ─────────────────────────────────────────────────────────────────────
    // stripe.confirmPayment() does two things:
    //   1. Collects card data from the <PaymentElement>
    //   2. Sends it directly to Stripe (never to your server)
    //
    // return_url: where to redirect if 3D Secure authentication is needed.
    //   Stripe appends ?payment_intent_client_secret=... to this URL
    //   so your success page can read the result.
    //
    // redirect: 'if_required' — only redirect for 3D Secure.
    //   For most cards, payment is confirmed without any redirect.
    // ─────────────────────────────────────────────────────────────────────
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/success`,
      },
      redirect: 'if_required',
    });

    if (error) {
      // This can be:
      // - Card declined
      // - Incorrect card number
      // - Card expired
      // - Authentication failed
      setMessage(error.message);
      setIsError(true);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Payment confirmed! No redirect needed.
      setMessage(`Payment of $${(amount / 100).toFixed(2)} successful! Your order is confirmed.`);
      setIsSuccess(true);
    } else {
      setMessage('Something unexpected happened. Please contact support.');
      setIsError(true);
    }

    setIsLoading(false);
  };

  const buttonStyle = {
    ...styles.button,
    ...(isLoading || !stripe || !elements ? styles.buttonDisabled : {}),
    ...(isLoading ? styles.buttonProcessing : {}),
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* ───────────────────────────────────────────────────────────────────
          <PaymentElement> is a pre-built, hosted UI from Stripe.
          It renders card number, expiry, CVC, and ZIP fields.
          Stripe handles all card data — your React app never sees raw card numbers.
          You can also configure it to show Google Pay, Apple Pay, etc.
      ─────────────────────────────────────────────────────────────────── */}
      <PaymentElement
        options={{
          layout: 'tabs', // 'tabs' | 'accordion' — how card vs wallet options are shown
        }}
      />

      <button
        type="submit"
        disabled={isLoading || !stripe || !elements || isSuccess}
        style={buttonStyle}
      >
        {isLoading ? (
          <>
            <span style={styles.spinner} />
            Processing...
          </>
        ) : isSuccess ? (
          '✅ Payment Complete'
        ) : (
          `Pay $${(amount / 100).toFixed(2)}`
        )}
      </button>

      {/* Show success or error message */}
      {message && !isSuccess && (
        <div style={isError ? styles.error : {}}>
          {message}
        </div>
      )}
      {isSuccess && (
        <div style={styles.success}>
          {message}
        </div>
      )}

      {/* CSS animation for spinner */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </form>
  );
}

export default CheckoutForm;
```

---

### 8.4 — SuccessPage.js (After 3D Secure Redirect)

When Stripe redirects to `/success` after 3D Secure authentication, read the result from the URL.

```jsx
// client/src/components/SuccessPage.js
import React, { useEffect, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f0fff4',
    fontFamily: 'Arial, sans-serif',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '48px 40px',
    maxWidth: '400px',
    width: '100%',
    textAlign: 'center',
    boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
  },
  icon:   { fontSize: '64px', marginBottom: '16px' },
  title:  { fontSize: '28px', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '8px' },
  sub:    { color: '#666', marginBottom: '24px', lineHeight: '1.5' },
  id:     { background: '#f4f4f8', padding: '10px', borderRadius: '6px', fontSize: '12px',
            fontFamily: 'monospace', color: '#555', wordBreak: 'break-all' },
  button: { marginTop: '24px', padding: '12px 28px', background: '#635bff', color: 'white',
            border: 'none', borderRadius: '8px', fontSize: '15px', cursor: 'pointer',
            fontWeight: 'bold' },
};

function SuccessPage() {
  const [status,        setStatus]        = useState('loading');
  const [paymentIntent, setPaymentIntent] = useState(null);

  useEffect(() => {
    // Stripe appends ?payment_intent_client_secret=... to the return_url
    // Use it to retrieve the PaymentIntent status
    const clientSecret = new URLSearchParams(window.location.search)
      .get('payment_intent_client_secret');

    if (!clientSecret) {
      // User navigated directly to /success — no payment result in URL
      setStatus('no_payment');
      return;
    }

    stripePromise.then(stripe => {
      stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
        setPaymentIntent(paymentIntent);
        setStatus(paymentIntent.status);
      });
    });
  }, []);

  if (status === 'loading') {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <div>Checking payment status...</div>
        </div>
      </div>
    );
  }

  if (status === 'succeeded') {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <div style={styles.icon}>🎉</div>
          <h1 style={styles.title}>Payment Successful!</h1>
          <p style={styles.sub}>
            Thank you for your purchase. You'll receive a confirmation email shortly.
          </p>
          {paymentIntent && (
            <div style={styles.id}>
              Payment ID: {paymentIntent.id}
            </div>
          )}
          <button style={styles.button} onClick={() => window.location.href = '/'}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (status === 'processing') {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <div style={styles.icon}>⏳</div>
          <h1 style={styles.title}>Payment Processing</h1>
          <p style={styles.sub}>
            Your payment is being processed. We'll email you when it's confirmed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.icon}>❌</div>
        <h1 style={{ ...styles.title, color: '#c53030' }}>Payment Failed</h1>
        <p style={styles.sub}>
          Something went wrong. Please try again or use a different card.
        </p>
        <button style={styles.button} onClick={() => window.location.href = '/'}>
          Try Again
        </button>
      </div>
    </div>
  );
}

export default SuccessPage;
```

---

## 9. Running the App

You need **3 terminal windows** running simultaneously.

### Terminal 1 — Express Server

```bash
cd server
npm run dev

# Expected output:
# 🚀 Server running on http://localhost:4000
# 🔑 Using key: sk_test_51...
```

### Terminal 2 — React App

```bash
cd client
npm start

# Expected output:
# Compiled successfully!
# Local: http://localhost:3000
```

### Terminal 3 — Stripe CLI (Webhook Forwarding)

```bash
stripe listen --forward-to localhost:4000/webhook

# Expected output:
# > Ready! Your webhook signing secret is whsec_xxxxxxxx
# > Copy this into your server/.env as STRIPE_WEBHOOK_SECRET
```

After getting the `whsec_...` from Terminal 3, update `server/.env`:

```env
STRIPE_WEBHOOK_SECRET=whsec_paste_the_value_here
```

Then restart Terminal 1 (Ctrl+C, then `npm run dev`).

---

## 10. Testing with Test Cards

Open **http://localhost:3000** and use these card numbers:

| Card Number | Expiry | CVC | What to Test |
|---|---|---|---|
| `4242 4242 4242 4242` | Any future | Any 3 digits | ✅ Successful payment |
| `4000 0025 0000 3155` | Any future | Any 3 digits | 🔐 3D Secure authentication |
| `4000 0000 0000 9995` | Any future | Any 3 digits | ❌ Declined — insufficient funds |
| `4000 0000 0000 0002` | Any future | Any 3 digits | ❌ Declined — generic decline |
| `4000 0000 0000 0069` | Any future | Any 3 digits | ❌ Declined — expired card |
| `4000 0000 0000 0127` | Any future | Any 3 digits | ❌ Declined — incorrect CVC |

### Testing a successful payment

1. Open http://localhost:3000
2. Enter `4242 4242 4242 4242` as the card number
3. Enter `12/34` as expiry and `123` as CVC
4. Click **"Pay $29.99"**
5. You should see **"Payment successful!"**
6. Check Terminal 1 — you should see: `✅ Payment succeeded: pi_xxxxx`
7. Check Terminal 3 — you should see webhook events logged
8. Open Stripe Dashboard → Payments to see the test transaction

### Testing webhooks manually

```bash
# Trigger a payment_intent.succeeded event manually
stripe trigger payment_intent.succeeded

# List all available triggerable events
stripe trigger --help
```

---

## 11. Common Errors & Fixes

| Error | Cause | Fix |
|---|---|---|
| `useStripe() must be used within Elements` | `CheckoutForm` not inside `<Elements>` | Wrap `<CheckoutForm>` with `<Elements>` in `CheckoutPage` |
| `You must provide a publishable key` | Wrong or missing env variable | Check `.env` name starts with `REACT_APP_` |
| `No such payment_intent` | Wrong secret key | Verify `STRIPE_SECRET_KEY` in `server/.env` |
| `Webhook signature verification failed` | Wrong or missing webhook secret | Copy `whsec_...` from Stripe CLI and add to `.env` |
| `CORS error` in browser console | Missing cors middleware | Add `app.use(cors({ origin: 'http://localhost:3000' }))` |
| `Amount must be at least 50` | Amount is too small | Minimum is 50 cents — use amount ≥ 50 |
| `stripe is null` | Stripe.js not loaded yet | Check that `stripePromise` is defined outside component |
| React env variable is `undefined` | Variable name missing `REACT_APP_` prefix | Rename to `REACT_APP_STRIPE_PUBLISHABLE_KEY` |
| `loadStripe` is called inside render | Performance/logic error | Move `const stripePromise = loadStripe(...)` outside the component |
| Webhook fires but order not fulfilled | Switch case missing | Add `case 'payment_intent.succeeded':` to your switch block |

---

## 12. Going Live Checklist

Before accepting real payments:

- [ ] **Verify your Stripe account** — Go to Dashboard → "Activate your account" — provide business name, address, bank account
- [ ] **Replace test keys with live keys** — `pk_live_...` and `sk_live_...` in both `.env` files
- [ ] **Set `REACT_APP_API_URL`** to your production server URL (e.g., `https://api.yourapp.com`)
- [ ] **Enable HTTPS** — Stripe requires it in production (use Let's Encrypt for free SSL)
- [ ] **Register a production webhook** in Stripe Dashboard → Developers → Webhooks → Add endpoint
- [ ] **Build the React app** — `npm run build` in `/client` — serve the `/build` folder
- [ ] **Implement order fulfillment** in the webhook handler (database update, email, etc.)
- [ ] **Add error logging** — use Sentry or similar to catch payment failures silently
- [ ] **Test with a real card** — make a small $1.00 test charge to confirm everything works end-to-end
- [ ] **Enable Stripe Radar** — free built-in fraud detection, available in Dashboard → Radar

### Production `.env` files

**`server/.env` (production):**
```env
STRIPE_SECRET_KEY=sk_live_your_live_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_live_webhook_secret
PORT=4000
NODE_ENV=production
```

**`client/.env` (production):**
```env
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_live_your_live_publishable_key
REACT_APP_API_URL=https://api.yourapp.com
```

---

## 13. Quick Reference

### Key packages

| Package | Where | Purpose |
|---|---|---|
| `stripe` | Server | Official Stripe Node.js SDK |
| `express` | Server | Web server framework |
| `dotenv` | Server | Load `.env` variables |
| `cors` | Server | Allow React to call Express |
| `@stripe/stripe-js` | Client | Loads Stripe.js securely |
| `@stripe/react-stripe-js` | Client | React components + hooks |
| `axios` | Client | HTTP requests to Express |

### Stripe React hooks

| Hook | What it returns | When to use |
|---|---|---|
| `useStripe()` | `stripe` object | To call `stripe.confirmPayment()` |
| `useElements()` | `elements` object | To access the mounted `<PaymentElement>` |

### Important URLs

| Resource | URL |
|---|---|
| Stripe Dashboard | https://dashboard.stripe.com |
| React Stripe Docs | https://stripe.com/docs/stripe-js/react |
| Test Card Numbers | https://stripe.com/docs/testing |
| Stripe CLI | https://stripe.com/docs/stripe-cli |
| Webhook Events | https://stripe.com/docs/webhooks/events |
| PaymentIntent API | https://stripe.com/docs/api/payment_intents |

### Key terminal commands

```bash
# Start everything
cd server && npm run dev          # Terminal 1
cd client && npm start            # Terminal 2
stripe listen --forward-to localhost:4000/webhook   # Terminal 3

# Stripe CLI helpers
stripe login                      # Authenticate CLI
stripe trigger payment_intent.succeeded   # Test webhook
stripe logs tail                  # Watch live API requests

# Build for production
cd client && npm run build
```

---

*Stripe API v3 • React 18 • Express.js 4 • @stripe/react-stripe-js 2.x*
