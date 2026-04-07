const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { requireAuth } = require('../lib/middleware');

router.get('/checkout', requireAuth, async (req, res) => {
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
    });

    if (cartItems.length === 0) {
      return res.redirect('/cart');
    }

    res.render('checkout/index', { cartItems, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Failed to load checkout' });
  }
});

router.post('/checkout', requireAuth, async (req, res) => {
  try {
    const { shippingName, shippingAddress, shippingCity, shippingState, shippingZip } = req.body;

    if (!shippingName || !shippingAddress || !shippingCity || !shippingState || !shippingZip) {
      const cartItems = await prisma.cartItem.findMany({
        where: { userId: req.session.user.id },
        include: {
          variant: {
            include: {
              product: {
                include: { vendor: true, images: { orderBy: { position: 'asc' }, take: 1 } },
              },
            },
          },
        },
      });
      return res.render('checkout/index', { cartItems, error: 'All shipping fields are required.' });
    }

    const order = await prisma.$transaction(async (tx) => {
      const cartItems = await tx.cartItem.findMany({
        where: { userId: req.session.user.id },
        include: {
          variant: {
            include: { product: true },
          },
        },
      });

      if (cartItems.length === 0) {
        throw new Error('Cart is empty');
      }

      let totalAmount = 0;
      let totalCommission = 0;
      const orderItems = [];

      for (const item of cartItems) {
        const variant = await tx.productVariant.findUnique({ where: { id: item.variantId } });
        if (!variant || variant.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.variant.product.name} (${item.variant.size}/${item.variant.color})`);
        }

        const unitPrice = Number(item.variant.product.price) + Number(item.variant.priceAdj);
        const lineTotal = unitPrice * item.quantity;
        const lineCommission = Math.round(lineTotal * 0.03 * 100) / 100; // 3% commission
        totalAmount += lineTotal;
        totalCommission += lineCommission;

        orderItems.push({
          productId: item.variant.product.id,
          variantId: item.variantId,
          vendorId: item.variant.product.vendorId,
          quantity: item.quantity,
          unitPrice,
          commission: lineCommission,
        });

        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const newOrder = await tx.order.create({
        data: {
          userId: req.session.user.id,
          totalAmount,
          platformFee: Math.round(totalCommission * 100) / 100,
          shippingName: shippingName.trim(),
          shippingAddress: shippingAddress.trim(),
          shippingCity: shippingCity.trim(),
          shippingState: shippingState.trim(),
          shippingZip: shippingZip.trim(),
          items: { create: orderItems },
        },
      });

      await tx.cartItem.deleteMany({ where: { userId: req.session.user.id } });

      return newOrder;
    });

    res.redirect(`/checkout/success?orderId=${order.id}`);
  } catch (err) {
    console.error(err);
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.session.user.id },
      include: {
        variant: {
          include: {
            product: {
              include: { vendor: true, images: { orderBy: { position: 'asc' }, take: 1 } },
            },
          },
        },
      },
    });
    res.render('checkout/index', { cartItems, error: err.message || 'Checkout failed. Please try again.' });
  }
});

router.get('/checkout/success', requireAuth, (req, res) => {
  res.render('checkout/success', { orderId: req.query.orderId });
});

module.exports = router;
