const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/menus - 메뉴 목록 조회 (옵션 포함)
router.get('/', async (req, res, next) => {
  try {
    const { rows: menus } = await pool.query(
      'SELECT id, name, description, price, image_url, stock FROM menus ORDER BY id'
    );

    for (const menu of menus) {
      const { rows: options } = await pool.query(
        'SELECT id, name, price FROM options WHERE menu_id = $1 ORDER BY id',
        [menu.id]
      );
      menu.options = options;
    }

    res.json(menus);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/menus/:id/stock - 재고 수동 조정
router.patch('/:id/stock', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { delta } = req.body;

    if (delta == null || typeof delta !== 'number') {
      return res.status(400).json({ error: 'delta 값이 필요합니다.' });
    }

    const { rows } = await pool.query(
      'SELECT id, stock FROM menus WHERE id = $1',
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ error: '메뉴를 찾을 수 없습니다.' });
    }

    const newStock = rows[0].stock + delta;
    if (newStock < 0) {
      return res.status(400).json({ error: '재고가 0 미만이 될 수 없습니다.' });
    }

    const { rows: updated } = await pool.query(
      'UPDATE menus SET stock = $1 WHERE id = $2 RETURNING id, name, stock',
      [newStock, id]
    );

    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
