const Stripe = require('stripe');

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
  const rawBody = await getRawBody(req);
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed':
      console.log('Nova subscricao iniciada:', event.data.object.id);
      break;
    case 'customer.subscription.created':
      console.log('Subscricao criada:', event.data.object.id);
      break;
    case 'customer.subscription.deleted':
      console.log('Subscricao cancelada:', event.data.object.id);
      break;
    case 'invoice.payment_failed':
      console.log('Pagamento falhou:', event.data.object.customer);
      break;
    case 'invoice.payment_succeeded':
      console.log('Pagamento bem-sucedido:', event.data.object.id);
      break;
  }

  res.status(200).json({ received: true });
};

module.exports.config = {
  api: {
    bodyParser: false,
  },
};
