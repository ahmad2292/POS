const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../models/database');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const router = express.Router();

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { business_name, owner_name, email, password } = req.body;
    
    // Check if email exists
    const existingUser = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const tenantId = uuidv4();
    const userId = uuidv4();
    const storeId = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 10);
    const trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    // Create tenant
    await query(`
      INSERT INTO tenants (id, business_name, owner_name, email, plan, status, trial_end, created_at)
      VALUES (?, ?, ?, ?, 'trial', 'trialing', ?, datetime('now'))
    `, [tenantId, business_name, owner_name, email, trialEnd]);

    // Create default store
    await query(`
      INSERT INTO stores (id, tenant_id, name, location, created_at)
      VALUES (?, ?, ?, 'Main Location', datetime('now'))
    `, [storeId, tenantId, business_name + ' - Main Store']);

    // Create owner user
    await query(`
      INSERT INTO users (id, tenant_id, store_id, email, full_name, role, password_hash, active, created_at)
      VALUES (?, ?, ?, ?, ?, 'owner', ?, 1, datetime('now'))
    `, [userId, tenantId, storeId, email, owner_name, hashedPassword]);

    const token = jwt.sign(
      { user_id: userId, tenant_id: tenantId, role: 'owner', store_id: storeId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: { id: userId, name: owner_name, email, role: 'owner' },
      tenant: { id: tenantId, business_name, plan: 'trial', status: 'trialing' }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// Create subscription
router.post('/create-subscription', async (req, res) => {
  try {
    const { tenant_id, plan } = req.body;
    
    const planPrices = {
      basic: 'price_basic_monthly',
      standard: 'price_standard_monthly', 
      premium: 'price_premium_monthly'
    };

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{
        price: planPrices[plan],
        quantity: 1,
      }],
      success_url: `${process.env.FRONTEND_URL}/dashboard?success=true`,
      cancel_url: `${process.env.FRONTEND_URL}/billing?canceled=true`,
      metadata: { tenant_id, plan }
    });

    res.json({ checkout_url: session.url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create subscription' });
  }
});

// Get subscription plans
router.get('/plans', async (req, res) => {
  try {
    const plans = {
      basic: {
        name: 'Basic',
        price: 29,
        features: {
          stores: 1,
          users: 2,
          terminals: 1,
          products: 'Unlimited',
          support: 'Email'
        }
      },
      standard: {
        name: 'Standard',
        price: 79,
        features: {
          stores: 3,
          users: 10,
          terminals: 5,
          products: 'Unlimited',
          support: 'Priority Email'
        }
      },
      premium: {
        name: 'Premium',
        price: 199,
        features: {
          stores: 'Unlimited',
          users: 'Unlimited',
          terminals: 'Unlimited',
          products: 'Unlimited',
          support: 'Phone & Email'
        }
      }
    };
    
    res.json(plans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

// Stripe webhook handler
router.post('/webhook', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        const { tenant_id, plan } = session.metadata;
        
        await query(`
          UPDATE tenants 
          SET plan = ?, status = 'active', stripe_customer_id = ?, updated_at = datetime('now')
          WHERE id = ?
        `, [plan, session.customer, tenant_id]);
        break;
        
      case 'invoice.payment_succeeded':
        // Handle successful payment
        break;
        
      case 'invoice.payment_failed':
        const invoice = event.data.object;
        const customerId = invoice.customer;
        
        await query(`
          UPDATE tenants 
          SET status = 'suspended', updated_at = datetime('now')
          WHERE stripe_customer_id = ?
        `, [customerId]);
        break;
        
      default:
        console.log(`Unhandled event type ${event.type}`);
    }
    
    res.json({received: true});
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

module.exports = router;