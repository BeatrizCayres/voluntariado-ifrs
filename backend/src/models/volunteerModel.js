/**
 * @module models/VolunteerModel
 * @description Camada de acesso a dados para voluntários
 */
const prisma = require('../config/prisma');

/**
 * @class VolunteerModel
 */
class VolunteerModel {
  /**
   * Lista voluntários
   * @returns {Promise<Array<Object>>} Voluntários ordenados pelo nome
   */
  static async findAll() {
    return prisma.volunteer.findMany({ orderBy: { name: 'asc' } });
  }

  /**
   * Busca voluntário por ID
   * @param {number|string} id - ID do voluntário
   * @returns {Promise<Object|undefined>} Voluntário encontrado, ou undefined se não existir
   */
  static async findById(id) {
    const volunteerId = Number(id);

    if (!Number.isInteger(volunteerId)) {
      return undefined;
    }

    const volunteer = await prisma.volunteer.findUnique({ where: { id: volunteerId } });

    return volunteer ?? undefined;
  }

  /**
   * Busca voluntário por e-mail
   * @param {string} email - E-mail do voluntário
   * @returns {Promise<Object|undefined>} Voluntário encontrado, ou undefined se não existir
   */
  static async findByEmail(email) {
    const volunteer = await prisma.volunteer.findUnique({ where: { email } });

    return volunteer ?? undefined;
  }

  /**
   * Cria voluntário
   * @param {Object} volunteer - Dados do voluntário
   * @param {string} volunteer.name - Nome
   * @param {string} volunteer.email - E-mail
   * @param {string} volunteer.telephone - Telefone
   * @returns {Promise<number>} ID inserido
   */
  static async create(volunteer) {
    const { name, email, telephone } = volunteer;

    const created = await prisma.volunteer.create({
      data: { name, email, telephone },
    });

    return created.id;
  }

  /**
   * Atualiza voluntário
   * @param {number|string} id - ID do voluntário
   * @param {Object} volunteer - Dados atualizados
   * @param {string} volunteer.name - Nome
   * @param {string} volunteer.email - E-mail
   * @param {string} volunteer.telephone - Telefone
   * @returns {Promise<number>} Linhas afetadas
   */
  static async update(id, volunteer) {
    const { name, email, telephone } = volunteer;

    const result = await prisma.volunteer.updateMany({
      where: { id: Number(id) },
      data: { name, email, telephone },
    });

    return result.count;
  }

  /**
   * Exclui voluntário
   * @param {number|string} id - ID do voluntário
   * @returns {Promise<number>} Linhas afetadas
   */
  static async delete(id) {
    const result = await prisma.volunteer.deleteMany({ where: { id: Number(id) } });

    return result.count;
  }
}

module.exports = VolunteerModel;
