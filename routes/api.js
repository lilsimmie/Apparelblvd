const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

router.get('/api/cart/count', async (req, res) => {
  try {
    if (!req.session || !req.session.user) {
      return res.json({ count: 0 });
    }
    const count = await prisma.cartItem.count({
      where: { userId: req.session.user.id },
    });
    res.json({ count });
  } catch (err) {
    console.error(err);
    res.json({ count: 0 });
  }
});

module.exports = router;
