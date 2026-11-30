/**
 * @module config/logger
 * @description Logger da aplicação feito com Winston. Grava os logs em JSON no console e nos arquivos logs/error.log e logs/combined.log.
 */
const path = require('path');
const { createLogger, format, transports } = require('winston');

const { combine, timestamp, errors, json } = format;

const logsDir = path.join(__dirname, '../../logs');

/**
 * Instância do logger compartilhada pela aplicação
 * @type {winston.Logger}
 */
const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(timestamp(), errors({ stack: true }), json()),
  silent: process.env.NODE_ENV === 'test',
  transports: [
    new transports.Console(),
    new transports.File({ filename: path.join(logsDir, 'error.log'), level: 'error' }),
    new transports.File({ filename: path.join(logsDir, 'combined.log') }),
  ],
});

module.exports = logger;
