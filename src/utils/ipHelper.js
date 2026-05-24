/**
 * Extract IP address from request
 */
const getClientIp = (req) => {
  return (
    req.headers['x-forwarded-for']?.split(',')[0] ||
    req.headers['x-real-ip'] ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    req.ip ||
    'unknown'
  );
};

/**
 * Extract device fingerprint from request
 */
const getDeviceFingerprint = (req) => {
  const userAgent = req.headers['user-agent'] || '';
  const acceptLanguage = req.headers['accept-language'] || '';
  const acceptEncoding = req.headers['accept-encoding'] || '';

  // Simple fingerprint (in production, use a proper fingerprinting library)
  return Buffer.from(`${userAgent}${acceptLanguage}${acceptEncoding}`)
    .toString('base64')
    .substring(0, 64);
};

/**
 * Extract metadata from request
 */
const getRequestMetadata = (req) => {
  const userAgent = req.headers['user-agent'] || '';

  return {
    userAgent,
    platform: getPlatform(userAgent),
    browser: getBrowser(userAgent),
  };
};

const getPlatform = (userAgent) => {
  if (/windows/i.test(userAgent)) return 'Windows';
  if (/macintosh|mac os x/i.test(userAgent)) return 'MacOS';
  if (/linux/i.test(userAgent)) return 'Linux';
  if (/android/i.test(userAgent)) return 'Android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'iOS';
  return 'Unknown';
};

const getBrowser = (userAgent) => {
  if (/chrome/i.test(userAgent)) return 'Chrome';
  if (/firefox/i.test(userAgent)) return 'Firefox';
  if (/safari/i.test(userAgent)) return 'Safari';
  if (/edge/i.test(userAgent)) return 'Edge';
  if (/opera/i.test(userAgent)) return 'Opera';
  return 'Unknown';
};

module.exports = {
  getClientIp,
  getDeviceFingerprint,
  getRequestMetadata,
};
