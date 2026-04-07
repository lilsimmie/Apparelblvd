const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { requireAuth } = require('../lib/middleware');

router.get('/cart', requireAuth, async (req, res) => {
  try {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.session.user.id },
      include: {
        variant: {
          include: {
            product: {
              include: {
                vendor: true,
                images: { orderBy: { position: 'asc' }, take: 1 },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.render('cart/index', { cartItems });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load cart' });
  }
});

router.post('/cart/add', requireAuth, async (req, res) => {
  try {
    const { variantId, quantity } = req.body;
    const qty = Math.max(1, parseInt(quantity) || 1);

    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) {
      return res.redirect('back');
    }
    if (variant.stock < qty) {
      return res.redirect('back');
    }

    await prisma.cartItem.upsert({
      where: {
        userId_variantId: {
          userId: req.session.user.id,
          variantId,
        },
      },
      update: { quantity: { increment: qty } },
      create: {
        userId: req.session.user.id,
        variantId,
        quantity: qty,
      },
    });

    const referer = req.get('Referer') || '/cart';
    res.redirect(referer);
  } catch (err) {
    console.error(err);
    res.redirect('/cart');
  }
});

router.post('/cart/update/:itemId', requireAuth, async (req, res) => {
  try {
    const { quantity } = req.body;
    const qty = parseInt(quantity) || 1;

    if (qty < 1) {
      await prisma.cartItem.delete({ where: { id: req.params.itemId } });
    } else {
      await prisma.cartItem.update({
        where: { id: req.params.itemId },
        data: { quantity: qty },
      });
    }

    res.redirect('/cart');
  } catch (err) {
    console.error(err);
    res.redirect('/cart');
  }
});

router.post('/cart/remove/:itemId', requireAuth, async (req, res) => {
  try {
    await prisma.cartItem.delete({ where: { id: req.params.itemId } });
    res.redirect('/cart');
  } catch (err) {
    console.error(err);
    res.redirect('/cart');
  }
});

module.exports = router;
