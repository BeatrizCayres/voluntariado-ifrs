/**
 * @module models/EventVolunteerModel
 * @description Camada de acesso a dados das inscrições de voluntários em eventos
 */
const prisma = require('../config/prisma');

/**
 * @class EventVolunteerModel
 */
class EventVolunteerModel {
  /**
   * Conta quantos voluntários estão inscritos em um evento
   * @param {number|string} eventId - ID do evento
   * @returns {Promise<number>} Quantidade de inscritos
   */
  static async countByEvent(eventId) {
    return prisma.eventVolunteer.count({ where: { event_id: Number(eventId) } });
  }

  /**
   * Verifica se o voluntário já está inscrito no evento
   * @param {number|string} eventId - ID do evento
   * @param {number|string} volunteerId - ID do voluntário
   * @returns {Promise<boolean>} true se a inscrição já existe
   */
  static async exists(eventId, volunteerId) {
    const registration = await prisma.eventVolunteer.findUnique({
      where: {
        event_id_volunteer_id: {
          event_id: Number(eventId),
          volunteer_id: Number(volunteerId),
        },
      },
    });

    return registration !== null;
  }

  /**
   * Inscreve um voluntário em um evento
   * @param {number|string} eventId - ID do evento
   * @param {number|string} volunteerId - ID do voluntário
   * @returns {Promise<void>}
   */
  static async add(eventId, volunteerId) {
    await prisma.eventVolunteer.create({
      data: {
        event_id: Number(eventId),
        volunteer_id: Number(volunteerId),
      },
    });
  }

  /**
   * Lista os voluntários inscritos em um evento
   * @param {number|string} eventId - ID do evento
   * @returns {Promise<Array<Object>>} Voluntários (id, name, email, telephone) ordenados pelo nome
   */
  static async findVolunteersByEvent(eventId) {
    return prisma.volunteer.findMany({
      where: { eventVolunteers: { some: { event_id: Number(eventId) } } },
      select: { id: true, name: true, email: true, telephone: true },
      orderBy: { name: 'asc' },
    });
  }
}

module.exports = EventVolunteerModel;
