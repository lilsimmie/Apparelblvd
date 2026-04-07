const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { requireAuth, requireRole } = require('../lib/middleware');
const slugify = require('slugify');

// Dashboard redirect
router.get('/dashboard', requireAuth, (req, res) => {
  const role = req.session.user.role;
  if (role === 'ADMIN') return res.redirect('/dashboard/admin');
  if (role === 'VENDOR') return res.redirect('/dashboard/vendor');
  return res.redirect('/dashboard/buyer/orders');
});

// ── BUYER ─────────────────────────────────────

router.get('/dashboard/buyer/orders', requireAuth, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.session.user.id },
      include: {
        items: {
          include: {
            product: { include: { images: { take: 1 } } },
            variant: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.render('dashboard/buyer/orders', { orders });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load orders' });
  }
});

router.get('/dashboard/buyer/profile', requireAuth, async (req, res) => {
  try {
    const profile = await prisma.user.findUnique({ where: { id: req.session.user.id } });
    res.render('dashboard/buyer/profile', { profile, success: null, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load profile' });
  }
});

router.post('/dashboard/buyer/profile', requireAuth, async (req, res) => {
  try {
    const { name, email } = req.body;
    await prisma.user.update({
      where: { id: req.session.user.id },
      data: { name: name.trim(), email: email.toLowerCase().trim() },
    });
    req.session.user.name = name.trim();
    req.session.user.email = email.toLowerCase().trim();
    const profile = await prisma.user.findUnique({ where: { id: req.session.user.id } });
    res.render('dashboard/buyer/profile', { profile, success: 'Profile updated!', error: null });
  } catch (err) {
    console.error(err);
    const profile = await prisma.user.findUnique({ where: { id: req.session.user.id } });
    res.render('dashboard/buyer/profile', { profile, success: null, error: 'Failed to update profile.' });
  }
});

// ── VENDOR ────────────────────────────────────

router.get('/dashboard/vendor', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const productCount = await prisma.product.count({ where: { vendorId: req.session.user.vendorId } });
    const orderItemCount = await prisma.orderItem.count({ where: { vendorId: req.session.user.vendorId } });
    res.render('dashboard/vendor/index', { productCount, orderItemCount });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load dashboard' });
  }
});

router.get('/dashboard/vendor/products', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { vendorId: req.session.user.vendorId },
      include: { category: true, images: { take: 1 }, _count: { select: { variants: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.render('dashboard/vendor/products', { products });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load products' });
  }
});

router.get('/dashboard/vendor/products/new', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.render('dashboard/vendor/product-form', { product: null, categories, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load form' });
  }
});

router.post('/dashboard/vendor/products', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const { name, description, categoryId, gender, price, compareAt, published, variants, imageUrls } = req.body;

    const slug = slugify(name, { lower: true, strict: true }) + '-' + Date.now().toString(36);

    const variantData = [];
    if (variants && Array.isArray(variants)) {
      let skuCounter = Date.now();
      for (const v of variants) {
        variantData.push({
          size: v.size || 'One Size',
          color: v.color || 'Default',
          sku: `SKU-${skuCounter++}`,
          stock: parseInt(v.stock) || 0,
          priceAdj: parseFloat(v.priceAdj) || 0,
        });
      }
    }

    const imageData = [];
    if (imageUrls) {
      const urls = Array.isArray(imageUrls) ? imageUrls : [imageUrls];
      urls.filter(u => u.trim()).forEach((url, i) => {
        imageData.push({ url: url.trim(), position: i });
      });
    }

    await prisma.product.create({
      data: {
        name: name.trim(),
        slug,
        description: (description || '').trim(),
        vendorId: req.session.user.vendorId,
        categoryId,
        gender: gender || 'UNISEX',
        price: parseFloat(price) || 0,
        compareAt: compareAt ? parseFloat(compareAt) : null,
        published: published === 'on' || published === 'true',
        variants: variantData.length > 0 ? { create: variantData } : undefined,
        images: imageData.length > 0 ? { create: imageData } : undefined,
      },
    });

    res.redirect('/dashboard/vendor/products');
  } catch (err) {
    console.error(err);
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.render('dashboard/vendor/product-form', { product: null, categories, error: 'Failed to create product.' });
  }
});

router.get('/dashboard/vendor/products/:id/edit', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { variants: true, images: { orderBy: { position: 'asc' } } },
    });
    if (!product || product.vendorId !== req.session.user.vendorId) {
      return res.redirect('/dashboard/vendor/products');
    }
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.render('dashboard/vendor/product-form', { product, categories, error: null });
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard/vendor/products');
  }
});

router.post('/dashboard/vendor/products/:id', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const { name, description, categoryId, gender, price, compareAt, published } = req.body;

    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product || product.vendorId !== req.session.user.vendorId) {
      return res.redirect('/dashboard/vendor/products');
    }

    await prisma.product.update({
      where: { id: req.params.id },
      data: {
        name: name.trim(),
        description: (description || '').trim(),
        categoryId,
        gender: gender || 'UNISEX',
        price: parseFloat(price) || 0,
        compareAt: compareAt ? parseFloat(compareAt) : null,
        published: published === 'on' || published === 'true',
      },
    });

    res.redirect('/dashboard/vendor/products');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard/vendor/products');
  }
});

router.post('/dashboard/vendor/products/:id/delete', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (product && product.vendorId === req.session.user.vendorId) {
      await prisma.product.delete({ where: { id: req.params.id } });
    }
    res.redirect('/dashboard/vendor/products');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard/vendor/products');
  }
});

router.get('/dashboard/vendor/orders', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const orderItems = await prisma.orderItem.findMany({
      where: { vendorId: req.session.user.vendorId },
      include: {
        product: true,
        variant: true,
        order: { include: { user: true } },
      },
      orderBy: { order: { createdAt: 'desc' } },
    });
    res.render('dashboard/vendor/orders', { orderItems });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load orders' });
  }
});

router.get('/dashboard/vendor/storefront', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const vendor = await prisma.vendor.findUnique({ where: { id: req.session.user.vendorId } });
    res.render('dashboard/vendor/storefront', { vendor, success: null, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load storefront settings' });
  }
});

router.post('/dashboard/vendor/storefront', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const { storeName, description, logo, banner, city, state } = req.body;
    await prisma.vendor.update({
      where: { id: req.session.user.vendorId },
      data: {
        storeName: (storeName || '').trim(),
        description: (description || '').trim(),
        logo: (logo || '').trim() || null,
        banner: (banner || '').trim() || null,
        city: (city || '').trim(),
        state: (state || '').trim(),
      },
    });
    const vendor = await prisma.vendor.findUnique({ where: { id: req.session.user.vendorId } });
    res.render('dashboard/vendor/storefront', { vendor, success: 'Storefront updated!', error: null });
  } catch (err) {
    console.error(err);
    const vendor = await prisma.vendor.findUnique({ where: { id: req.session.user.vendorId } });
    res.render('dashboard/vendor/storefront', { vendor, success: null, error: 'Failed to update storefront.' });
  }
});

// ── ADMIN ─────────────────────────────────────

router.get('/dashboard/admin', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const [userCount, vendorCount, productCount, orderCount, orders, approvedVendors] = await Promise.all([
      prisma.user.count(),
      prisma.vendor.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.findMany({ select: { platformFee: true } }),
      prisma.vendor.count({ where: { status: 'APPROVED' } }),
    ]);

    const totalCommission = orders.reduce((sum, o) => sum + Number(o.platformFee || 0), 0);
    const monthlySubRevenue = approvedVendors * 50;
    const totalRevenue = totalCommission + monthlySubRevenue;

    res.render('dashboard/admin/index', {
      userCount, vendorCount, productCount, orderCount,
      totalCommission, monthlySubRevenue, totalRevenue,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load admin dashboard' });
  }
});

router.get('/dashboard/admin/revenue', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const [orders, vendors] = await Promise.all([
      prisma.order.findMany({
        include: { items: { include: { product: { include: { vendor: true } } } }, user: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.vendor.findMany({
        where: { status: 'APPROVED' },
        include: { subscriptions: { orderBy: { periodStart: 'desc' } } },
      }),
    ]);

    const totalCommission = orders.reduce((sum, o) => sum + Number(o.platformFee || 0), 0);
    const approvedVendors = vendors.length;
    const monthlySubRevenue = approvedVendors * 50;

    res.render('dashboard/admin/revenue', {
      orders, vendors, totalCommission, monthlySubRevenue, approvedVendors,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load revenue' });
  }
});

router.get('/dashboard/admin/users', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    res.render('dashboard/admin/users', { users });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load users' });
  }
});

router.get('/dashboard/admin/vendors', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const vendors = await prisma.vendor.findMany({
      include: { user: true, _count: { select: { products: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.render('dashboard/admin/vendors', { vendors });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load vendors' });
  }
});

router.post('/dashboard/admin/vendors/:id/approve', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    await prisma.vendor.update({ where: { id: req.params.id }, data: { status: 'APPROVED' } });
    res.redirect('/dashboard/admin/vendors');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard/admin/vendors');
  }
});

router.post('/dashboard/admin/vendors/:id/suspend', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    await prisma.vendor.update({ where: { id: req.params.id }, data: { status: 'SUSPENDED' } });
    res.redirect('/dashboard/admin/vendors');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard/admin/vendors');
  }
});

router.get('/dashboard/admin/products', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { vendor: true, category: true },
      orderBy: { createdAt: 'desc' },
    });
    res.render('dashboard/admin/products', { products });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load products' });
  }
});

router.post('/dashboard/admin/products/:id/delete', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.redirect('/dashboard/admin/products');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard/admin/products');
  }
});

router.get('/dashboard/admin/orders', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.render('dashboard/admin/orders', { orders });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load orders' });
  }
});

router.post('/dashboard/admin/orders/:id/status', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const { status } = req.body;
    await prisma.order.update({ where: { id: req.params.id }, data: { status } });
    res.redirect('/dashboard/admin/orders');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard/admin/orders');
  }
});

router.get('/dashboard/admin/categories', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });
    res.render('dashboard/admin/categories', { categories });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load categories' });
  }
});

module.exports = router;
