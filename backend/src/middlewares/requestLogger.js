/**
 * @module middlewares/RequestLogger
 * @description Middleware que registra cada requisição HTTP no log
 */
const logger = require('../config/logger');

/**
 * Registra método, URL, status, duração em milissegundos e o e-mail do usuário
 * autenticado (quando houver) assim que a resposta termina
 * @param {Object} req - Objeto de requisição Express
 * @param {Object} res - Objeto de resposta Express
 * @param {Function} next - Próximo middleware
 * @returns {void}
 */
function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;

    logger.info('Requisição HTTP', {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      // req.user é preenchido pelo authenticateToken nas rotas protegidas
      user: req.user ? req.user.email : undefined,
    });
  });

  next();
}

module.exports = requestLogger;
