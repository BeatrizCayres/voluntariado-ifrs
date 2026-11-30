/**
 * @module prisma/seed
 * @description Popula o banco com os dados iniciais (os mesmos INSERTs do database.sql).
 * Usa upsert em tudo, então pode rodar várias vezes sem duplicar registros.
 */
const prisma = require('../src/config/prisma');

// Senha: 123456 (mesmos hashes bcrypt do database.sql)
const users = [
  {
    email: 'usuario@ifrs.edu.br',
    password: '$2b$10$382cEJJYi5YxSBNvWmufHeoPHX3dqIB9NP2R2XWzt/w.DnC0gmCr2',
    role: 'user',
  },
  {
    email: 'admin@ifrs.edu.br',
    password: '$2b$10$MEeeCiEPyuyX0gAqyM9MyOYkYV7umDPVszsFrsiuTdeSFwoOYWCpa',
    role: 'admin',
  },
];

// Os eventos não têm campo único além do ID, então o ID fixo é a chave do upsert
const events = [
  {
    id: 1,
    name: 'Doação de sangue',
    category: 'Doação',
    location: 'Porto Alegre',
    eventDate: '2026-10-15',
    capacity: 500,
  },
  {
    id: 2,
    name: 'Arrecadação de alimentos',
    category: 'Arrecadação',
    location: 'Caxias do Sul',
    eventDate: '2026-10-22',
    capacity: 800,
  },
  {
    id: 3,
    name: 'Campanha do agasalho',
    category: 'Doação',
    location: 'Gramado',
    eventDate: '2026-11-05',
    capacity: 1000,
  },
  {
    id: 4,
    name: 'Mutirão ambiental',
    category: 'Ambiental',
    location: 'Campus Porto Alegre',
    eventDate: '2026-11-20',
    capacity: 2,
  },
];

const volunteers = [
  { name: 'Ana Torres', email: 'anatorres@gmail.com', telephone: '54988888888' },
  { name: 'Jorge Falcão', email: 'jorge11@gmail.com', telephone: '54988887878' },
  { name: 'João Gomes', email: 'gomesjoao@gmail.com', telephone: '54988898700' },
];

/**
 * Cria os registros iniciais que ainda não existem
 * @returns {Promise<void>}
 */
async function main() {
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }

  for (const event of events) {
    await prisma.event.upsert({
      where: { id: event.id },
      update: {},
      create: { ...event, eventDate: new Date(event.eventDate) },
    });
  }

  // Guarda os IDs dos voluntários para montar as inscrições
  const volunteerIds = [];
  for (const volunteer of volunteers) {
    const saved = await prisma.volunteer.upsert({
      where: { email: volunteer.email },
      update: {},
      create: volunteer,
    });
    volunteerIds.push(saved.id);
  }

  // Inscrições: Ana Torres e Jorge Falcão no evento 1
  const registrations = [
    { event_id: 1, volunteer_id: volunteerIds[0] },
    { event_id: 1, volunteer_id: volunteerIds[1] },
  ];
  for (const registration of registrations) {
    await prisma.eventVolunteer.upsert({
      where: { event_id_volunteer_id: registration },
      update: {},
      create: registration,
    });
  }

  console.log(
    `Seed concluído: ${users.length} usuários, ${events.length} eventos, ` +
      `${volunteers.length} voluntários e ${registrations.length} inscrições`,
  );
}

main()
  .catch((error) => {
    console.error('Erro ao rodar o seed:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
