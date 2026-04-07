const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

router.get('/vendors', async (req, res) => {
  try {
    const view = req.query.view || 'list';
    const vendors = await prisma.vendor.findMany({
      where: { status: 'APPROVED' },
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { storeName: 'asc' },
    });

    res.render('vendors/index', { vendors, view });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load vendors' });
  }
});

router.get('/vendors/:slug', async (req, res) => {
  try {
    const vendor = await prisma.vendor.findUnique({
      where: { slug: req.params.slug },
    });

    if (!vendor || vendor.status !== 'APPROVED') {
      return res.status(404).render('error', { message: 'Vendor not found' });
    }

    const { category, q } = req.query;
    const where = { vendorId: vendor.id, published: true };

    if (category) {
      where.category = { slug: category };
    }
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { position: 'asc' }, take: 1 },
        category: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });

    res.render('vendors/show', { vendor, products, categories, query: req.query });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load vendor' });
  }
});

module.exports = router;
