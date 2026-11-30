const VolunteerModel = require('../../models/volunteerModel');
const VolunteerService = require('../../services/volunteerService');

jest.mock('../../models/volunteerModel');

describe('VolunteerService (Testes Unitários)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validVolunteer = {
    name: '  Maria da Silva  ',
    email: '  maria@ifrs.edu.br  ',
    telephone: '(54) 99999-8888',
  };

  describe('createVolunteer', () => {
    it('deve normalizar e cadastrar voluntário válido (sucesso)', async () => {
      VolunteerModel.findByEmail.mockResolvedValue(undefined);
      VolunteerModel.create.mockResolvedValue(7);

      const result = await VolunteerService.createVolunteer(validVolunteer);

      expect(VolunteerModel.create).toHaveBeenCalledWith({
        name: 'Maria da Silva',
        email: 'maria@ifrs.edu.br',
        telephone: '54999998888',
      });
      expect(result).toEqual({ message: 'Voluntário cadastrado com sucesso', id: 7 });
    });

    it('deve lançar erro se os dados forem inválidos (erro)', async () => {
      await expect(
        VolunteerService.createVolunteer({ name: 'Ana', email: 'invalido', telephone: '123' }),
      ).rejects.toThrow('Dados do voluntário inválidos');
      expect(VolunteerModel.create).not.toHaveBeenCalled();
    });

    it('deve lançar erro se o e-mail já estiver cadastrado (erro)', async () => {
      VolunteerModel.findByEmail.mockResolvedValue({ id: 1, email: 'maria@ifrs.edu.br' });

      await expect(VolunteerService.createVolunteer(validVolunteer)).rejects.toThrow(
        'Voluntário já cadastrado',
      );
    });
  });

  describe('updateVolunteer', () => {
    it('deve atualizar voluntário quando e-mail pertence ao próprio registro (sucesso)', async () => {
      VolunteerModel.findById.mockResolvedValue({ id: 3, email: 'maria@ifrs.edu.br' });
      VolunteerModel.findByEmail.mockResolvedValue({ id: 3, email: 'maria@ifrs.edu.br' });
      VolunteerModel.update.mockResolvedValue(1);

      const result = await VolunteerService.updateVolunteer(3, validVolunteer);

      expect(VolunteerModel.update).toHaveBeenCalledWith(3, {
        name: 'Maria da Silva',
        email: 'maria@ifrs.edu.br',
        telephone: '54999998888',
      });
      expect(result).toEqual({ message: 'Voluntário atualizado com sucesso' });
    });

    it('deve lançar erro se voluntário não for encontrado (erro)', async () => {
      VolunteerModel.findById.mockResolvedValue(undefined);

      await expect(VolunteerService.updateVolunteer(99, validVolunteer)).rejects.toThrow(
        'Voluntário não encontrado',
      );
    });

    it('deve lançar erro se e-mail já pertencer a outro voluntário (erro)', async () => {
      VolunteerModel.findById.mockResolvedValue({ id: 3, email: 'maria@ifrs.edu.br' });
      VolunteerModel.findByEmail.mockResolvedValue({ id: 4, email: 'maria@ifrs.edu.br' });

      await expect(VolunteerService.updateVolunteer(3, validVolunteer)).rejects.toThrow(
        'Voluntário já cadastrado',
      );
    });
  });

  describe('deleteVolunteer', () => {
    it('deve excluir voluntário existente (sucesso)', async () => {
      VolunteerModel.findById.mockResolvedValue({ id: 3 });
      VolunteerModel.delete.mockResolvedValue(1);

      const result = await VolunteerService.deleteVolunteer(3);

      expect(VolunteerModel.delete).toHaveBeenCalledWith(3);
      expect(result).toEqual({ message: 'Voluntário excluído com sucesso' });
    });

    it('deve lançar erro ao tentar excluir voluntário inexistente (erro)', async () => {
      VolunteerModel.findById.mockResolvedValue(undefined);

      await expect(VolunteerService.deleteVolunteer(99)).rejects.toThrow(
        'Voluntário não encontrado',
      );
    });
  });
});
