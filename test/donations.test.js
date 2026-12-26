const assert = require('node:assert/strict');
const test = require('node:test');

const initializeDonation = require('../api/donations/initialize');
const verifyDonation = require('../api/donations/verify');

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(value) {
      this.body = value;
      return this;
    },
  };
}

function createRequest(method, body, query = {}, headers = {}) {
  return {
    method,
    body,
    query,
    headers: {
      host: 'careinitiative.ngo',
      origin: 'https://careinitiative.ngo',
      ...headers,
    },
  };
}

function setPaymentEnvironment(testContext) {
  const previous = {
    PAYSTACK_SECRET_KEY: process.env.PAYSTACK_SECRET_KEY,
    CARE_SITE_URL: process.env.CARE_SITE_URL,
  };
  process.env.PAYSTACK_SECRET_KEY = 'sk_test_example';
  process.env.CARE_SITE_URL = 'https://careinitiative.ngo';
  testContext.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });
}

test('initializes a KES donation through Paystack hosted checkout', async t => {
  setPaymentEnvironment(t);
  let requestUrl;
  let requestOptions;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requestUrl = url;
    requestOptions = options;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/example' },
      }),
    };
  });

  const response = createResponse();
  await initializeDonation(
    createRequest('POST', {
      email: 'donor@example.com',
      name: 'Test Donor',
      amount: 2000,
      cause: 'Youth Empowerment',
    }),
    response
  );

  assert.equal(response.statusCode, 200);
  assert.equal(
    requestUrl,
    'https://api.paystack.co/transaction/initialize'
  );
  assert.equal(requestOptions.headers.Authorization, 'Bearer sk_test_example');
  assert.deepEqual(JSON.parse(requestOptions.body), {
    email: 'donor@example.com',
    amount: '200000',
    currency: 'KES',
    callback_url: 'https://careinitiative.ngo/get-involved.html?donation=callback',
    metadata: {
      purpose: 'care_donation',
      donor_name: 'Test Donor',
      cause: 'Youth Empowerment',
    },
  });
  assert.equal(response.body.authorizationUrl, 'https://checkout.paystack.com/example');
});

test('rejects invalid donation amounts and cross-origin requests', async t => {
  setPaymentEnvironment(t);
  const fetchMock = t.mock.method(globalThis, 'fetch');

  const invalidAmountResponse = createResponse();
  await initializeDonation(
    createRequest('POST', { email: 'donor@example.com', amount: 0 }),
    invalidAmountResponse
  );
  assert.equal(invalidAmountResponse.statusCode, 400);

  const fractionalAmountResponse = createResponse();
  await initializeDonation(
    createRequest('POST', { email: 'donor@example.com', amount: 99.5 }),
    fractionalAmountResponse
  );
  assert.equal(fractionalAmountResponse.statusCode, 400);

  const crossOriginResponse = createResponse();
  await initializeDonation(
    createRequest(
      'POST',
      { email: 'donor@example.com', amount: 500 },
      {},
      { origin: 'https://attacker.example' }
    ),
    crossOriginResponse
  );
  assert.equal(crossOriginResponse.statusCode, 403);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('confirms only successful KES donations belonging to this site', async t => {
  setPaymentEnvironment(t);
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      status: true,
      data: {
        amount: 200000,
        currency: 'KES',
        status: 'success',
        metadata: { purpose: 'care_donation' },
      },
    }),
  }));

  const response = createResponse();
  await verifyDonation(
    createRequest('GET', undefined, { reference: 'payment_reference_123' }),
    response
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, {
    status: 'success',
    amount: 2000,
    currency: 'KES',
  });
});

test('does not send donors to checkout URLs outside Paystack', async t => {
  setPaymentEnvironment(t);
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      status: true,
      data: { authorization_url: 'https://checkout.attacker.example/pay' },
    }),
  }));

  const response = createResponse();
  await initializeDonation(
    createRequest('POST', { email: 'donor@example.com', amount: 500 }),
    response
  );

  assert.equal(response.statusCode, 502);
  assert.equal(response.body.authorizationUrl, undefined);
});
