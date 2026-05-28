const Stripe = require('stripe');

const PRICES = {
  basico: 'price_1Tc4NYBPbMHGNaMNbIpgHFbb',
  intermedio: 'price_1Tc4NYBPbMHGNaMNg19r7qvz',
  completo: 'price_1Tc4NYBPbMHGNaMNpLqoEq8q',
};

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  const { plan } = req.body;
  const priceId = PRICES[plan];

  if (!priceId) {
    return res.status(400).json({ error: 'Plano inválido' });
  }

  const origin = `https://${req.headers.host}`;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#pricing`,
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      locale: 'pt',
    });

    res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: err.message });
  }
};
