const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10000, // máximo 100 requests por IP
  message: {
    error: "Muitas requisições, tente novamente mais tarde."
  }
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
        erro: "Muitas tentativas de login. Tente novamente mais tarde."
    }
});

module.exports = {limiter, loginLimiter}