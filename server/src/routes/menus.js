const express = require('express');
const router = express.Router();

// GET /api/menus - 메뉴 목록 조회 (옵션 포함)
router.get('/', (req, res) => {
  res.json({ message: 'GET /api/menus - 메뉴 목록 (구현 예정)' });
});

// PATCH /api/menus/:id/stock - 재고 수동 조정
router.patch('/:id/stock', (req, res) => {
  const { id } = req.params;
  res.json({ message: `PATCH /api/menus/${id}/stock - 재고 조정 (구현 예정)` });
});

module.exports = router;
