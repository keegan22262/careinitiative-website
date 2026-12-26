const { isSameOriginRequest } = require('../../lib/paystack');

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  if (!isSameOriginRequest(request)) {
    return response.status(403).json({ error: 'Request origin is not allowed.' });
  }

  const { PAYSTACK_SECRET_KEY } = process.env;
  if (!PAYSTACK_SECRET_KEY) {
    console.error('Donation payments are not configured.');
    return response.status(503).json({
      error: 'Donation status is temporarily unavailable.',
    });
  }

  const reference = request.query?.reference;
  if (
    typeof reference !== 'string' ||
    !/^[A-Za-z0-9._-]{8,100}$/.test(reference)
  ) {
    return response.status(400).json({ error: 'The payment reference is invalid.' });
  }

  try {
    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` } }
    );
    const result = await paystackResponse.json();
    const transaction = result?.data;

    if (
      !paystackResponse.ok ||
      result?.status !== true ||
      transaction?.metadata?.purpose !== 'care_donation' ||
      transaction?.currency !== 'KES' ||
      !Number.isSafeInteger(transaction?.amount) ||
      transaction.amount <= 0 ||
      transaction.amount % 100 !== 0
    ) {
      console.error(`Paystack could not verify donation reference (HTTP ${paystackResponse.status}).`);
      return response.status(502).json({
        error: 'Donation status could not be confirmed. Please refresh this page to retry.',
      });
    }

    if (transaction.status === 'success') {
      return response.status(200).json({
        status: 'success',
        amount: transaction.amount / 100,
        currency: 'KES',
      });
    }

    return response.status(200).json({
      status: ['failed', 'abandoned', 'reversed'].includes(transaction.status)
        ? 'failed'
        : 'pending',
    });
  } catch (error) {
    console.error('Failed to verify a donation with Paystack:', error);
    return response.status(502).json({
      error: 'Donation status could not be confirmed. Please refresh this page to retry.',
    });
  }
};
