const EventModel = require('../../models/eventModel');
const EventVolunteerModel = require('../../models/eventVolunteerModel');
const VolunteerService = require('../../services/volunteerService');
const EventService = require('../../services/eventService');

jest.mock('../../models/eventModel');
jest.mock('../../models/eventVolunteerModel');
jest.mock('../../services/volunteerService');

describe('EventService (Testes Unitários)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validEvent = {
    name: 'Mutirão Ambiental IFRS',
    category: 'Meio Ambiente',
    location: 'Campus Bento Gonçalves',
    eventDate: '2026-12-15',
    capacity: 10,
  };

  describe('getAllEvents e getEventById', () => {
    it('deve listar todos os eventos filtrados por categoria (sucesso)', async () => {
      EventModel.findAll.mockResolvedValue([{ id: 1, ...validEvent }]);

      const result = await EventService.getAllEvents('Meio Ambiente');

      expect(EventModel.findAll).toHaveBeenCalledWith('Meio Ambiente');
      expect(result).toHaveLength(1);
    });

    it('deve retornar evento existente por ID (sucesso)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent });

      const result = await EventService.getEventById(1);

      expect(result.id).toBe(1);
    });

    it('deve lançar erro quando evento não existe (erro)', async () => {
      EventModel.findById.mockResolvedValue(undefined);

      await expect(EventService.getEventById(999)).rejects.toThrow('Evento não encontrado');
    });
  });

  describe('createEvent', () => {
    it('deve criar evento com dados válidos (sucesso)', async () => {
      EventModel.create.mockResolvedValue(5);

      const result = await EventService.createEvent(validEvent);

      expect(EventModel.create).toHaveBeenCalledWith(validEvent);
      expect(result).toEqual({ message: 'Evento cadastrado com sucesso', id: 5 });
    });

    it('deve rejeitar evento com nome curto, data inválida ou capacidade menor que 1 (erro)', async () => {
      await expect(EventService.createEvent({ ...validEvent, name: 'Curto' })).rejects.toThrow(
        'Dados do evento inválidos',
      );
      await expect(
        EventService.createEvent({ ...validEvent, eventDate: '15/12/2026' }),
      ).rejects.toThrow('Dados do evento inválidos');
      await expect(EventService.createEvent({ ...validEvent, capacity: 0 })).rejects.toThrow(
        'Dados do evento inválidos',
      );
      expect(EventModel.create).not.toHaveBeenCalled();
    });
  });

  describe('updateEvent', () => {
    it('deve atualizar evento quando capacidade é maior ou igual aos inscritos (sucesso)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent });
      EventVolunteerModel.countByEvent.mockResolvedValue(5);
      EventModel.update.mockResolvedValue(1);

      const result = await EventService.updateEvent(1, { ...validEvent, capacity: 8 });

      expect(EventModel.update).toHaveBeenCalledWith(1, { ...validEvent, capacity: 8 });
      expect(result).toEqual({ message: 'Evento atualizado com sucesso' });
    });

    it('deve impedir redução da capacidade abaixo do número de inscritos (erro)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent });
      EventVolunteerModel.countByEvent.mockResolvedValue(6);

      await expect(EventService.updateEvent(1, { ...validEvent, capacity: 4 })).rejects.toThrow(
        'Capacidade menor que o número de inscritos',
      );
      expect(EventModel.update).not.toHaveBeenCalled();
    });
  });

  describe('deleteEvent', () => {
    it('deve excluir evento existente (sucesso)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent });
      EventModel.delete.mockResolvedValue(1);

      const result = await EventService.deleteEvent(1);

      expect(EventModel.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual({ message: 'Evento excluído com sucesso' });
    });

    it('deve lançar erro ao tentar excluir evento inexistente (erro)', async () => {
      EventModel.findById.mockResolvedValue(undefined);

      await expect(EventService.deleteEvent(99)).rejects.toThrow('Evento não encontrado');
    });
  });

  describe('registerVolunteer', () => {
    it('deve inscrever voluntário quando há vagas disponíveis (sucesso)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent, capacity: 5 });
      VolunteerService.getVolunteerById.mockResolvedValue({ id: 2, name: 'Maria Silva' });
      EventVolunteerModel.exists.mockResolvedValue(false);
      EventVolunteerModel.countByEvent.mockResolvedValue(3);
      EventVolunteerModel.add.mockResolvedValue(1);

      const result = await EventService.registerVolunteer(1, 2);

      expect(EventVolunteerModel.add).toHaveBeenCalledWith(1, 2);
      expect(result).toEqual({ message: 'Voluntário inscrito no evento com sucesso' });
    });

    it('deve lançar erro se volunteerId não for informado (erro)', async () => {
      await expect(EventService.registerVolunteer(1, undefined)).rejects.toThrow(
        'Voluntário não informado',
      );
    });

    it('deve lançar erro se voluntário já estiver inscrito (erro)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent });
      VolunteerService.getVolunteerById.mockResolvedValue({ id: 2, name: 'Maria Silva' });
      EventVolunteerModel.exists.mockResolvedValue(true);

      await expect(EventService.registerVolunteer(1, 2)).rejects.toThrow(
        'Voluntário já inscrito neste evento',
      );
    });

    it('deve lançar erro se o evento atingir capacidade máxima (erro)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent, capacity: 2 });
      VolunteerService.getVolunteerById.mockResolvedValue({ id: 2, name: 'Maria Silva' });
      EventVolunteerModel.exists.mockResolvedValue(false);
      EventVolunteerModel.countByEvent.mockResolvedValue(2);

      await expect(EventService.registerVolunteer(1, 2)).rejects.toThrow(
        'Limite máximo de voluntários por evento atingido',
      );
    });
  });
});
