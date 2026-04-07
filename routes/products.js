const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

router.get('/products', async (req, res) => {
  try {
    const { q, category, gender, vendor, state, sort, page } = req.query;
    const perPage = 12;
    const currentPage = Math.max(1, parseInt(page) || 1);

    const where = { published: true };

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (category) {
      where.category = { slug: category };
    }
    if (gender) {
      where.gender = gender;
    }
    if (vendor) {
      where.vendor = { slug: vendor };
    }
    if (state) {
      where.vendor = { ...(where.vendor || {}), state };
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    else if (sort === 'price_desc') orderBy = { price: 'desc' };
    else if (sort === 'name') orderBy = { name: 'asc' };

    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { position: 'asc' }, take: 1 },
          vendor: true,
          category: true,
        },
        orderBy,
        skip: (currentPage - 1) * perPage,
        take: perPage,
      }),
      prisma.product.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / perPage);

    const [categories, vendors, states] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
      prisma.vendor.findMany({ where: { status: 'APPROVED' }, orderBy: { storeName: 'asc' } }),
      prisma.vendor.findMany({
        where: { status: 'APPROVED' },
        select: { state: true },
        distinct: ['state'],
        orderBy: { state: 'asc' },
      }),
    ]);

    res.render('products/index', {
      products,
      categories,
      vendors,
      states: states.map(s => s.state),
      totalPages,
      currentPage,
      query: req.query,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load products' });
  }
});

router.get('/products/:slug', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        images: { orderBy: { position: 'asc' } },
        variants: true,
        vendor: true,
        category: true,
      },
    });

    if (!product) {
      return res.status(404).render('error', { message: 'Product not found' });
    }

    const relatedProducts = await prisma.product.findMany({
      where: {
        vendorId: product.vendorId,
        published: true,
        id: { not: product.id },
      },
      include: {
        images: { orderBy: { position: 'asc' }, take: 1 },
        vendor: true,
      },
      take: 4,
    });

    res.render('products/show', { product, relatedProducts });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load product' });
  }
});

module.exports = router;
