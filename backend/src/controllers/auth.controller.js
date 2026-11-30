/**
 * @module controllers/AuthController
 * @description Controlador de autenticação
 */
const UserService = require('../services/userService');
const logger = require('../config/logger');

/**
 * @class AuthController
 */
class AuthController {
  /**
   * Cadastra um novo usuário
   * @param {Object} req - Corpo com email, password e role
   * @param {Object} res - Resposta Express
   * @returns {Promise<Object>} 201 com mensagem e ID criado, 409 se o e-mail já existe
   */
  static async register(req, res) {
    try {
      const result = await UserService.registerUser(req.body);

      return res.status(201).json(result);
    } catch (error) {
      // o Controller transforma os erros do Service em respostas HTTP.
      if (error.message === 'Usuário já existe') {
        return res.status(409).json({ message: error.message });
      }

      if (error.message === 'E-mail e senha são obrigatórios') {
        return res.status(400).json({ message: error.message });
      }

      logger.error('Erro ao cadastrar usuário', error);
      return res.status(500).json({
        message: 'Erro ao cadastrar usuário',
        error: error.message,
      });
    }
  }

  /**
   * Autentica o usuário e devolve o token JWT
   * @param {Object} req - Corpo com email e password
   * @param {Object} res - Resposta Express
   * @returns {Promise<Object>} 200 com token e dados do usuário, 401 se as credenciais forem inválidas
   */
  static async login(req, res) {
    try {
      const result = await UserService.loginUser(req.body);

      logger.info('Login realizado', { user: result.user.email });
      return res.status(200).json(result);
    } catch (error) {
      if (error.message === 'Usuário não encontrado' || error.message === 'Senha inválida') {
        logger.warn('Falha no login', { user: req.body?.email, motivo: error.message });
        return res.status(401).json({ message: error.message });
      }

      if (error.message === 'E-mail e senha são obrigatórios') {
        return res.status(400).json({ message: error.message });
      }

      logger.error('Erro ao realizar login', error);
      return res.status(500).json({
        message: 'Erro ao realizar login',
        error: error.message,
      });
    }
  }
}

module.exports = AuthController;
