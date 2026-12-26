function isSameOriginRequest(request) {
  if (request.headers['sec-fetch-site'] === 'cross-site') {
    return false;
  }

  const origin = request.headers.origin;
  if (!origin) {
    return true;
  }

  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }

  const requestHost = request.headers['x-forwarded-host'] || request.headers.host;
  return Boolean(requestHost) && originHost === requestHost.toLowerCase();
}

function getSiteUrl() {
  const configuredUrl = process.env.CARE_SITE_URL;
  if (!configuredUrl) {
    return null;
  }

  try {
    const siteUrl = new URL(configuredUrl);
    const isLocalhost = ['localhost', '127.0.0.1'].includes(siteUrl.hostname);
    if (
      !['https:', ...(isLocalhost ? ['http:'] : [])].includes(siteUrl.protocol) ||
      siteUrl.username ||
      siteUrl.password ||
      siteUrl.pathname !== '/' ||
      siteUrl.search ||
      siteUrl.hash
    ) {
      return null;
    }

    return siteUrl.origin;
  } catch {
    return null;
  }
}

module.exports = { getSiteUrl, isSameOriginRequest };
