require('dotenv').config();

const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const { Pool } = require('pg');
const path = require('path');
const prisma = require('./lib/prisma');

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Make prisma available via app.locals
app.locals.prisma = prisma;

// PostgreSQL pool for session store
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Lazy initialization for serverless cold starts
let initialized = false;

async function ensureInitialized() {
  if (initialized) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "session" (
      "sid" varchar NOT NULL COLLATE "default",
      "sess" json NOT NULL,
      "expire" timestamp(6) NOT NULL
    ) WITH (OIDS=FALSE);
  `);
  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'session_pkey'
      ) THEN
        ALTER TABLE "session" ADD CONSTRAINT "session_pkey" PRIMARY KEY ("sid") NOT DEFERRABLE INITIALLY IMMEDIATE;
      END IF;
    END
    $$;
  `);
  initialized = true;
}

// Session middleware
app.use(session({
  store: new pgSession({
    pool: pool,
    tableName: 'session',
  }),
  secret: process.env.SESSION_SECRET || process.env.NEXTAUTH_SECRET || 'apparel-blvd-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  },
}));

// Init check + locals middleware
app.use(async (req, res, next) => {
  try {
    await ensureInitialized();
  } catch (err) {
    console.error('Session table init error:', err);
  }
  res.locals.user = req.session.user || null;
  res.locals.prisma = prisma;
  next();
});

// Routes
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/products'));
app.use('/', require('./routes/vendors'));
app.use('/', require('./routes/categories'));
app.use('/', require('./routes/cart'));
app.use('/', require('./routes/checkout'));
app.use('/', require('./routes/dashboard'));
app.use('/', require('./routes/upload'));
app.use('/', require('./routes/api'));

// Home page
app.get('/', async (req, res) => {
  try {
    const allProducts = await prisma.product.findMany({
      where: { published: true },
      include: {
        images: { orderBy: { position: 'asc' }, take: 1 },
        vendor: true,
        category: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    const maleProducts = allProducts.filter(p => p.gender === 'MALE').slice(0, 8);
    const femaleProducts = allProducts.filter(p => p.gender === 'FEMALE').slice(0, 8);
    const unisexProducts = allProducts.filter(p => p.gender === 'UNISEX').slice(0, 8);

    const topStores = await prisma.vendor.findMany({
      where: { status: 'APPROVED' },
      include: { _count: { select: { products: true } } },
      orderBy: { products: { _count: 'desc' } },
      take: 6,
    });

    const stateMap = {};
    allProducts.forEach(p => {
      const st = p.vendor.state;
      if (!stateMap[st]) stateMap[st] = [];
      if (stateMap[st].length < 4) stateMap[st].push(p);
    });
    const stateData = Object.entries(stateMap).map(([state, products]) => ({ state, products })).slice(0, 5);

    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });

    res.render('home', { maleProducts, femaleProducts, unisexProducts, topStores, stateData, categories });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Something went wrong' });
  }
});

// 404
app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found' });
});

module.exports = app;

// Start server only when run directly (not imported by Vercel)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  ensureInitialized()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Apparel Blvd running on http://localhost:${PORT}`);
      });
    })
    .catch(err => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
