require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL;

const adapter = new PrismaPg({
  connectionString,
  options: process.env.NODE_ENV === 'production'
    ? { ssl: { rejectUnauthorized: false } }
    : undefined,
});

// Reuse client in development to avoid too many connections
const globalForPrisma = globalThis;

const prisma = globalForPrisma.__prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__prisma = prisma;
}

module.exports = prisma;
