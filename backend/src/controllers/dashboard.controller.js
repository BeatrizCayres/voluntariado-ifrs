/**
 * @module controllers/DashboardController
 * @description Controlador do painel. Usa os dados do JWT preenchidos pelo middleware authenticateToken.
 */

/**
 * @class DashboardController
 */
class DashboardController {
  /**
   * Painel do usuário autenticado
   * @param {Object} req - Requisição com req.user
   * @param {Object} res - Resposta Express
   * @returns {Object} Mensagem, e-mail e papel do usuário
   */
  static dashboard(req, res) {
    return res.status(200).json({
      message: 'Bem-vindo ao painel',
      user: req.user.email,
      role: req.user.role,
    });
  }

  /**
   * Painel administrativo (somente admins)
   * @param {Object} req - Requisição com req.user
   * @param {Object} res - Resposta Express
   * @returns {Object} Mensagem, e-mail e papel do usuário
   */
  static admin(req, res) {
    return res.status(200).json({
      message: 'Bem-vindo à área administrativa',
      user: req.user.email,
      role: req.user.role,
    });
  }
}

module.exports = DashboardController;
