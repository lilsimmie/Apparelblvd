const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const slugify = require('slugify');

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/login', { error: null });
});

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/register', { error: null });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.render('auth/login', { error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { vendor: true },
    });

    if (!user) {
      return res.render('auth/login', { error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.hashedPassword);
    if (!valid) {
      return res.render('auth/login', { error: 'Invalid email or password.' });
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      vendorId: user.vendor ? user.vendor.id : null,
    };

    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.render('auth/login', { error: 'Something went wrong. Please try again.' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role, storeName, city, state } = req.body;

    if (!name || !email || !password) {
      return res.render('auth/register', { error: 'All fields are required.' });
    }
    if (password.length < 6) {
      return res.render('auth/register', { error: 'Password must be at least 6 characters.' });
    }
    if (password !== confirmPassword) {
      return res.render('auth/register', { error: 'Passwords do not match.' });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return res.render('auth/register', { error: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role === 'VENDOR' ? 'VENDOR' : 'BUYER';

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        hashedPassword,
        role: userRole,
      },
    });

    let vendorId = null;
    if (userRole === 'VENDOR') {
      const slug = slugify(storeName || name, { lower: true, strict: true });
      const vendor = await prisma.vendor.create({
        data: {
          userId: user.id,
          storeName: (storeName || name).trim(),
          slug,
          city: (city || '').trim(),
          state: (state || '').trim(),
          country: 'US',
          status: 'PENDING',
        },
      });
      vendorId = vendor.id;
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      vendorId,
    };

    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.render('auth/register', { error: 'Something went wrong. Please try again.' });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

module.exports = router;
