const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

router.get('/categories/:slug', async (req, res) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug: req.params.slug },
    });

    if (!category) {
      return res.status(404).render('error', { message: 'Category not found' });
    }

    const products = await prisma.product.findMany({
      where: { categoryId: category.id, published: true },
      include: {
        images: { orderBy: { position: 'asc' }, take: 1 },
        vendor: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.render('categories/show', { category, products });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load category' });
  }
});

module.exports = router;
