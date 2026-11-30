const jwt = require('jsonwebtoken');
const { authenticateToken, authorizeRole } = require('../../middlewares/auth.middleware');

jest.mock('jsonwebtoken');

describe('AuthMiddleware (Testes Unitários)', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';
    req = { headers: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  describe('authenticateToken', () => {
    it('deve retornar 401 quando o token não é informado (erro)', () => {
      authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Token não informado' });
      expect(next).not.toHaveBeenCalled();
    });

    it('deve retornar 403 quando o token é inválido ou expirado (erro)', () => {
      req.headers.authorization = 'Bearer token_invalido';
      jwt.verify.mockImplementation((token, secret, cb) => cb(new Error('invalid token')));

      authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: 'Token inválido ou expirado' });
      expect(next).not.toHaveBeenCalled();
    });

    it('deve preencher req.user e chamar next() quando o token é válido (sucesso)', () => {
      req.headers.authorization = 'Bearer token_valido';
      const userPayload = { email: 'admin@ifrs.edu.br', role: 'admin' };
      jwt.verify.mockImplementation((token, secret, cb) => cb(null, userPayload));

      authenticateToken(req, res, next);

      expect(req.user).toEqual(userPayload);
      expect(next).toHaveBeenCalledTimes(1);
    });
  });

  describe('authorizeRole', () => {
    it('deve chamar next() quando o usuário possui o papel exigido (sucesso)', () => {
      req.user = { email: 'admin@ifrs.edu.br', role: 'admin' };

      authorizeRole('admin')(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('deve retornar 403 quando o usuário não possui o papel exigido (erro)', () => {
      req.user = { email: 'usuario@ifrs.edu.br', role: 'user' };

      authorizeRole('admin')(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: 'Acesso negado' });
      expect(next).not.toHaveBeenCalled();
    });
  });
});
