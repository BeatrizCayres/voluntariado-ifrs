const request = require('supertest');
const bcrypt = require('bcryptjs');

jest.mock('../../models/userModel');
jest.mock('../../models/eventModel');
jest.mock('../../models/volunteerModel');
jest.mock('../../models/eventVolunteerModel');

const UserModel = require('../../models/userModel');
const EventModel = require('../../models/eventModel');
const VolunteerModel = require('../../models/volunteerModel');
const EventVolunteerModel = require('../../models/eventVolunteerModel');
const app = require('../../app');

describe('API Voluntariado IFRS (Testes de Integração com Supertest)', () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'integration-test-secret';
    const adminHash = await bcrypt.hash('admin123', 4);
    const userHash = await bcrypt.hash('123456', 4);

    UserModel.findByEmail.mockImplementation(async (email) => {
      if (email === 'admin@ifrs.edu.br') {
        return { id: 1, email: 'admin@ifrs.edu.br', password: adminHash, role: 'admin' };
      }
      if (email === 'usuario@ifrs.edu.br') {
        return { id: 2, email: 'usuario@ifrs.edu.br', password: userHash, role: 'user' };
      }
      return undefined;
    });

    const adminRes = await request(app)
      .post('/auth/login')
      .send({ email: 'admin@ifrs.edu.br', password: 'admin123' });
    adminToken = adminRes.body.token;

    const userRes = await request(app)
      .post('/auth/login')
      .send({ email: 'usuario@ifrs.edu.br', password: '123456' });
    userToken = userRes.body.token;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/login', () => {
    it('deve autenticar usuário válido e retornar token JWT (200)', async () => {
      const hash = await bcrypt.hash('admin123', 4);
      UserModel.findByEmail.mockResolvedValue({
        id: 1,
        email: 'admin@ifrs.edu.br',
        password: hash,
        role: 'admin',
      });

      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'admin@ifrs.edu.br', password: 'admin123' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toEqual({ email: 'admin@ifrs.edu.br', role: 'admin' });
    });

    it('deve retornar 401 quando as credenciais forem inválidas', async () => {
      UserModel.findByEmail.mockResolvedValue(undefined);

      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'naoexiste@ifrs.edu.br', password: '123' });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: 'Usuário não encontrado' });
    });
  });

  describe('Rotas de Eventos (/events)', () => {
    const validEvent = {
      name: 'Campanha do Agasalho IFRS',
      category: 'Doação',
      location: 'Campus Porto Alegre',
      eventDate: '2026-12-20',
      capacity: 15,
    };

    it('GET /events deve listar eventos publicamente (200)', async () => {
      EventModel.findAll.mockResolvedValue([{ id: 1, ...validEvent }]);

      const res = await request(app).get('/events?category=Doação');

      expect(res.status).toBe(200);
      expect(EventModel.findAll).toHaveBeenCalledWith('Doação');
      expect(res.body).toHaveLength(1);
    });

    it('GET /events/:id deve retornar 404 quando evento não existe', async () => {
      EventModel.findById.mockResolvedValue(undefined);

      const res = await request(app).get('/events/999');

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: 'Evento não encontrado' });
    });

    it('POST /events deve retornar 401 sem token JWT', async () => {
      const res = await request(app).post('/events').send(validEvent);

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: 'Token não informado' });
    });

    it('POST /events deve retornar 403 para usuário sem papel admin', async () => {
      const res = await request(app)
        .post('/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validEvent);

      expect(res.status).toBe(403);
      expect(res.body).toEqual({ message: 'Acesso negado' });
    });

    it('POST /events deve retornar 400 para dados inválidos mesmo com admin', async () => {
      const res = await request(app)
        .post('/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validEvent, name: 'Curto' });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Dados do evento inválidos' });
    });

    it('POST /events deve cadastrar evento com sucesso quando admin (201)', async () => {
      EventModel.create.mockResolvedValue(12);

      const res = await request(app)
        .post('/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEvent);

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ message: 'Evento cadastrado com sucesso', id: 12 });
    });

    it('PUT /events/:id deve retornar 409 se capacidade for menor que inscritos', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent });
      EventVolunteerModel.countByEvent.mockResolvedValue(10);

      const res = await request(app)
        .put('/events/1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...validEvent, capacity: 5 });

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ message: 'Capacidade menor que o número de inscritos' });
    });

    it('DELETE /events/:id deve excluir evento com sucesso quando admin (200)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent });
      EventModel.delete.mockResolvedValue(1);

      const res = await request(app)
        .delete('/events/1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: 'Evento excluído com sucesso' });
    });

    it('POST /events/:id/volunteers deve inscrever voluntário autenticado (201)', async () => {
      EventModel.findById.mockResolvedValue({ id: 1, ...validEvent, capacity: 5 });
      VolunteerModel.findById.mockResolvedValue({ id: 3, name: 'João Pereira' });
      EventVolunteerModel.exists.mockResolvedValue(false);
      EventVolunteerModel.countByEvent.mockResolvedValue(1);
      EventVolunteerModel.add.mockResolvedValue(1);

      const res = await request(app)
        .post('/events/1/volunteers')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ volunteer_id: 3 });

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ message: 'Voluntário inscrito no evento com sucesso' });
    });
  });

  describe('Rotas de Voluntários (/volunteers)', () => {
    const validVolunteer = {
      name: 'Maria Oliveira',
      email: 'maria@ifrs.edu.br',
      telephone: '54999998888',
    };

    it('GET /volunteers deve retornar 401 sem autenticação', async () => {
      const res = await request(app).get('/volunteers');

      expect(res.status).toBe(401);
    });

    it('GET /volunteers deve listar voluntários quando autenticado (200)', async () => {
      VolunteerModel.findAll.mockResolvedValue([{ id: 1, ...validVolunteer }]);

      const res = await request(app).get('/volunteers').set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
    });

    it('POST /volunteers deve retornar 409 se e-mail já estiver cadastrado', async () => {
      VolunteerModel.findByEmail.mockResolvedValue({ id: 1, ...validVolunteer });

      const res = await request(app)
        .post('/volunteers')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validVolunteer);

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ message: 'Voluntário já cadastrado' });
    });

    it('POST /volunteers deve cadastrar voluntário válido (201)', async () => {
      VolunteerModel.findByEmail.mockResolvedValue(undefined);
      VolunteerModel.create.mockResolvedValue(4);

      const res = await request(app)
        .post('/volunteers')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validVolunteer);

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ message: 'Voluntário cadastrado com sucesso', id: 4 });
    });
  });

  describe('Rotas de Dashboard (/dashboard)', () => {
    it('GET /dashboard deve permitir qualquer usuário autenticado (200)', async () => {
      const res = await request(app).get('/dashboard').set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toBe('usuario@ifrs.edu.br');
    });

    it('GET /dashboard/admin deve bloquear usuário comum (403) e liberar admin (200)', async () => {
      const forbiddenRes = await request(app)
        .get('/dashboard/admin')
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbiddenRes.status).toBe(403);

      const adminRes = await request(app)
        .get('/dashboard/admin')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.role).toBe('admin');
    });
  });
});
