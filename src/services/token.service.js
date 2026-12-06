const jwt = require('jsonwebtoken');
const env = require('../config/env');

const signAccessToken = (userId) =>
  jwt.sign({ sub: String(userId), type: 'access' }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });

const signRefreshToken = (userId) =>
  jwt.sign({ sub: String(userId), type: 'refresh' }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });

function verifyWith(token, secret, type) {
  const payload = jwt.verify(token, secret);
  if (payload.type !== type) {
    const err = new Error('Tipe token salah');
    err.name = 'JsonWebTokenError';
    throw err;
  }
  return payload;
}

const verifyAccessToken = (token) => verifyWith(token, env.jwt.accessSecret, 'access');
const verifyRefreshToken = (token) => verifyWith(token, env.jwt.refreshSecret, 'refresh');

module.exports = { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken };
