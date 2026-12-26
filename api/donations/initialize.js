const { getSiteUrl, isSameOriginRequest } = require('../../lib/paystack');

const allowedCauses = new Set([
  'Humanitarian Assistance',
  'Child Protection & Orphan Support',
  'Mental Health & Psychosocial Support',
  'Youth Empowerment',
  'Environmental Protection',
]);

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  if (!isSameOriginRequest(request)) {
    return response.status(403).json({ error: 'Request origin is not allowed.' });
  }

  const { PAYSTACK_SECRET_KEY } = process.env;
  const siteUrl = getSiteUrl();
  if (!PAYSTACK_SECRET_KEY || !siteUrl) {
    console.error('Donation payments are not configured.');
    return response.status(503).json({
      error: 'Online donations are temporarily unavailable. Please contact CARE Initiative.',
    });
  }

  const body = request.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Please check your donation details.' });
  }

  const { amount, email, name = '', cause = '' } = body;
  const validName = typeof name === 'string' && name.trim().length <= 120;
  const validEmail = typeof email === 'string' &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const validAmount = Number.isSafeInteger(amount) &&
    amount >= 1 &&
    Number.isSafeInteger(amount * 100);
  const validCause = cause === '' ||
    (typeof cause === 'string' && allowedCauses.has(cause));

  if (!validName || !validEmail || !validAmount || !validCause) {
    return response.status(400).json({
      error: 'Enter a valid email and a positive whole-number donation in KES.',
    });
  }

  const callbackUrl = new URL('/get-involved.html?donation=callback', siteUrl).toString();

  try {
    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim(),
        amount: String(amount * 100),
        currency: 'KES',
        callback_url: callbackUrl,
        metadata: {
          purpose: 'care_donation',
          donor_name: name.trim(),
          cause,
        },
      }),
    });

    const result = await paystackResponse.json();
    const authorizationUrl = result?.data?.authorization_url;
    let checkoutUrl;
    try {
      checkoutUrl = new URL(authorizationUrl);
    } catch {
      checkoutUrl = null;
    }

    if (
      !paystackResponse.ok ||
      result?.status !== true ||
      checkoutUrl?.origin !== 'https://checkout.paystack.com'
    ) {
      console.error(`Paystack could not initialize a donation (HTTP ${paystackResponse.status}).`);
      return response.status(502).json({
        error: 'Secure checkout could not be started. Please try again shortly.',
      });
    }

    return response.status(200).json({ authorizationUrl: checkoutUrl.toString() });
  } catch (error) {
    console.error('Failed to initialize a donation with Paystack:', error);
    return response.status(502).json({
      error: 'Secure checkout could not be started. Please try again shortly.',
    });
  }
};
