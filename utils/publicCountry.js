const { COUNTRIES, DEFAULT_COUNTRY } = require('../config/countries');

const SUPPORTED_COUNTRIES = new Set(COUNTRIES.map((c) => c.code));

// The country a customer/provider app request is for: `?country=AU`, a `country` body field, or an
// `X-Country` header. Without one (or if unknown) it falls back to the default country.
const publicCountry = (req) => {
  const raw = (req.query && req.query.country) || (req.body && req.body.country) || req.headers['x-country'] || DEFAULT_COUNTRY;
  const code = String(Array.isArray(raw) ? raw[0] : raw).trim().toUpperCase();
  return SUPPORTED_COUNTRIES.has(code) ? code : DEFAULT_COUNTRY;
};

module.exports = publicCountry;
