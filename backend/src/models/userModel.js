/**
 * @module models/UserModel
 * @description Camada de acesso a dados para usuários
 */
const prisma = require('../config/prisma');

/**
 * @class UserModel
 */
class UserModel {
  /**
   * Busca usuário por email
   * @param {string} email - E-mail do usuário
   * @returns {Promise<Object|undefined>} Usuário encontrado, ou undefined se não existir
   */
  static async findByEmail(email) {
    if (!email) {
      return undefined;
    }

    const user = await prisma.user.findUnique({ where: { email } });

    return user ?? undefined;
  }

  /**
   * Cria usuário
   * @param {Object} user - Dados do usuário
   * @param {string} user.email - E-mail
   * @param {string} user.password - Senha já criptografada com bcrypt
   * @param {string} user.role - Papel ('user' ou 'admin')
   * @returns {Promise<number>} ID inserido
   */
  static async create(user) {
    const { email, password, role } = user;

    const created = await prisma.user.create({
      data: { email, password, role },
    });

    return created.id;
  }
}

module.exports = UserModel;
