/**
 * @module config/prisma
 * @description Instância única (singleton) do Prisma Client usada por todos os Models.
 * A conexão com o MySQL é feita pelo driver adapter do MariaDB.
 */
require('dotenv').config();

const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
const { PrismaClient } = require('../../generated/prisma');

/**
 * Adapter que abre o pool de conexões a partir da DATABASE_URL do .env
 * @type {PrismaMariaDb}
 */
const adapter = new PrismaMariaDb(process.env.DATABASE_URL);

/**
 * Cliente do Prisma compartilhado pela aplicação inteira
 * @type {PrismaClient}
 */
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
