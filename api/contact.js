const allowedInterests = new Set([
  'Volunteer',
  'Donate',
  'Partner With Us',
  'General Enquiry',
]);

const fieldLimits = {
  name: 120,
  email: 254,
  phone: 40,
  organization: 150,
  subject: 180,
  message: 5000,
  country: 100,
};

function readField(body, field) {
  const value = body[field];
  if (value === undefined) {
    return '';
  }
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length <= fieldLimits[field] ? trimmed : null;
}

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const origin = request.headers.origin;
  const requestHost = request.headers['x-forwarded-host'] || request.headers.host;
  if (request.headers['sec-fetch-site'] === 'cross-site') {
    return response.status(403).json({ error: 'Request origin is not allowed.' });
  }
  if (origin) {
    let originHost;
    try {
      originHost = new URL(origin).host;
    } catch {
      return response.status(403).json({ error: 'Request origin is not allowed.' });
    }
    if (!requestHost || originHost !== requestHost.toLowerCase()) {
      return response.status(403).json({ error: 'Request origin is not allowed.' });
    }
  }

  const {
    RESEND_API_KEY,
    CARE_EMAIL_FROM,
    CARE_CONTACT_EMAIL,
  } = process.env;

  if (!RESEND_API_KEY || !CARE_EMAIL_FROM || !CARE_CONTACT_EMAIL) {
    console.error('Contact email is not configured in the environment.');
    return response.status(503).json({
      error: 'The contact form is temporarily unavailable. Please email careinitiative13@gmail.com.',
    });
  }

  const body = request.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Please submit the form again.' });
  }

  if (typeof body.website === 'string' && body.website.trim()) {
    return response.status(400).json({ error: 'Please submit the form again.' });
  }

  const fields = Object.fromEntries(
    Object.keys(fieldLimits).map(field => [field, readField(body, field)])
  );
  const requiredFields = ['name', 'email', 'subject', 'message'];
  const hasInvalidField = Object.values(fields).some(value => value === null);
  const hasMissingRequiredField = requiredFields.some(field => !fields[field]);
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email || '');
  const interests = body.interests === undefined ? [] : body.interests;
  const hasInvalidInterests = !Array.isArray(interests) ||
    interests.length > allowedInterests.size ||
    interests.some(interest => !allowedInterests.has(interest));

  if (
    hasInvalidField ||
    hasMissingRequiredField ||
    !isValidEmail ||
    hasInvalidInterests
  ) {
    return response.status(400).json({
      error: 'Check the required fields and try submitting the form again.',
    });
  }

  const subject = fields.subject.replace(/[\r\n]+/g, ' ');
  const text = [
    'New message from the CARE Initiative website',
    '',
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Phone: ${fields.phone || 'Not provided'}`,
    `Organisation: ${fields.organization || 'Not provided'}`,
    `Country: ${fields.country || 'Not provided'}`,
    `Topic(s): ${interests.join(', ') || 'Not selected'}`,
    `Subject: ${subject}`,
    '',
    'Message:',
    fields.message,
  ].join('\n');

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: CARE_EMAIL_FROM,
        to: [CARE_CONTACT_EMAIL],
        reply_to: fields.email,
        subject: `Website contact: ${subject}`,
        text,
      }),
    });

    if (!resendResponse.ok) {
      console.error(`Resend rejected the contact email with status ${resendResponse.status}.`);
      return response.status(502).json({
        error: 'Your message could not be sent. Please try again or email careinitiative13@gmail.com.',
      });
    }

    return response.status(200).json({ message: 'Thanks — your message has been sent.' });
  } catch (error) {
    console.error('Failed to send contact email through Resend:', error);
    return response.status(502).json({
      error: 'Your message could not be sent. Please try again or email careinitiative13@gmail.com.',
    });
  }
};
