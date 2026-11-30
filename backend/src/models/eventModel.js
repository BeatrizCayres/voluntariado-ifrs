/**
 * @module models/EventModel
 * @description Camada de acesso a dados para eventos
 */
const prisma = require('../config/prisma');

/**
 * @class EventModel
 */
class EventModel {
  /**
   * Lista eventos
   * @param {string} [category] - Categoria para filtrar (opcional)
   * @returns {Promise<Array<Object>>} Eventos ordenados pela data
   */
  static async findAll(category) {
    if (category) {
      return prisma.event.findMany({
        where: { category },
        orderBy: { eventDate: 'asc' },
      });
    }

    return prisma.event.findMany({ orderBy: { eventDate: 'asc' } });
  }

  /**
   * Busca evento por ID
   * @param {number|string} id - ID do evento
   * @returns {Promise<Object|undefined>} Evento encontrado, ou undefined se não existir
   */
  static async findById(id) {
    const eventId = Number(id);

    if (!Number.isInteger(eventId)) {
      return undefined;
    }

    const event = await prisma.event.findUnique({ where: { id: eventId } });

    return event ?? undefined;
  }

  /**
   * Cria evento
   * @param {Object} event - Dados do evento
   * @param {string} event.name - Nome
   * @param {string} event.category - Categoria
   * @param {string} event.location - Local
   * @param {string} event.eventDate - Data no formato AAAA-MM-DD
   * @param {number|string} event.capacity - Número máximo de voluntários
   * @returns {Promise<number>} ID inserido
   */
  static async create(event) {
    const { name, category, location, eventDate, capacity } = event;

    const created = await prisma.event.create({
      data: {
        name,
        category,
        location,
        eventDate: new Date(eventDate),
        capacity: Number(capacity),
      },
    });

    return created.id;
  }

  /**
   * Atualiza evento
   * @param {number|string} id - ID do evento
   * @param {Object} event - Dados atualizados (mesmos campos do create)
   * @returns {Promise<number>} Linhas afetadas
   */
  static async update(id, event) {
    const { name, category, location, eventDate, capacity } = event;

    const result = await prisma.event.updateMany({
      where: { id: Number(id) },
      data: {
        name,
        category,
        location,
        eventDate: new Date(eventDate),
        capacity: Number(capacity),
      },
    });

    return result.count;
  }

  /**
   * Exclui evento
   * @param {number|string} id - ID do evento
   * @returns {Promise<number>} Linhas afetadas
   */
  static async delete(id) {
    const result = await prisma.event.deleteMany({ where: { id: Number(id) } });

    return result.count;
  }
}

module.exports = EventModel;
