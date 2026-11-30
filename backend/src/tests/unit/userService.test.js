const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../../models/userModel');
const UserService = require('../../services/userService');

jest.mock('../../models/userModel');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('UserService (Testes Unitários)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';
  });

  describe('registerUser', () => {
    it('deve cadastrar um novo usuário com senha criptografada (sucesso)', async () => {
      UserModel.findByEmail.mockResolvedValue(undefined);
      bcrypt.hash.mockResolvedValue('hashed_password');
      UserModel.create.mockResolvedValue(10);

      const payload = { email: 'novo@ifrs.edu.br', password: '123456', role: 'user' };
      const result = await UserService.registerUser({ ...payload });

      expect(UserModel.findByEmail).toHaveBeenCalledWith('novo@ifrs.edu.br');
      expect(bcrypt.hash).toHaveBeenCalledWith('123456', 10);
      expect(UserModel.create).toHaveBeenCalledWith({
        email: 'novo@ifrs.edu.br',
        password: 'hashed_password',
        role: 'user',
      });
      expect(result).toEqual({ message: 'Usuário registrado com sucesso', id: 10 });
    });

    it('deve lançar erro se o e-mail já estiver cadastrado (erro)', async () => {
      UserModel.findByEmail.mockResolvedValue({ id: 1, email: 'existente@ifrs.edu.br' });

      await expect(
        UserService.registerUser({
          email: 'existente@ifrs.edu.br',
          password: '123456',
          role: 'user',
        }),
      ).rejects.toThrow('Usuário já existe');

      expect(UserModel.create).not.toHaveBeenCalled();
    });
  });

  describe('loginUser', () => {
    it('deve autenticar usuário válido e retornar token JWT (sucesso)', async () => {
      UserModel.findByEmail.mockResolvedValue({
        id: 1,
        email: 'admin@ifrs.edu.br',
        password: 'hashed_password',
        role: 'admin',
      });
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue('fake.jwt.token');

      const result = await UserService.loginUser({
        email: 'admin@ifrs.edu.br',
        password: 'admin123',
      });

      expect(bcrypt.compare).toHaveBeenCalledWith('admin123', 'hashed_password');
      expect(jwt.sign).toHaveBeenCalledWith(
        { email: 'admin@ifrs.edu.br', role: 'admin' },
        'test-secret',
        { expiresIn: '1h' },
      );
      expect(result).toEqual({
        token: 'fake.jwt.token',
        user: { email: 'admin@ifrs.edu.br', role: 'admin' },
      });
    });

    it('deve lançar erro quando usuário não é encontrado (erro)', async () => {
      UserModel.findByEmail.mockResolvedValue(undefined);

      await expect(
        UserService.loginUser({ email: 'inexistente@ifrs.edu.br', password: '123456' }),
      ).rejects.toThrow('Usuário não encontrado');
    });

    it('deve lançar erro quando a senha é inválida (erro)', async () => {
      UserModel.findByEmail.mockResolvedValue({
        id: 1,
        email: 'admin@ifrs.edu.br',
        password: 'hashed_password',
        role: 'admin',
      });
      bcrypt.compare.mockResolvedValue(false);

      await expect(
        UserService.loginUser({ email: 'admin@ifrs.edu.br', password: 'errada' }),
      ).rejects.toThrow('Senha inválida');
    });
  });
});
