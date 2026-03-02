const express = require('express');
const router = express.Router();

// GET /api/orders - 주문 목록 조회
router.get('/', (req, res) => {
  res.json({ message: 'GET /api/orders - 주문 목록 (구현 예정)' });
});

// GET /api/orders/:id - 주문 단건 조회
router.get('/:id', (req, res) => {
  const { id } = req.params;
  res.json({ message: `GET /api/orders/${id} - 주문 단건 조회 (구현 예정)` });
});

// POST /api/orders - 주문 생성
router.post('/', (req, res) => {
  res.status(201).json({ message: 'POST /api/orders - 주문 생성 (구현 예정)' });
});

// PATCH /api/orders/:id/status - 주문 상태 변경
router.patch('/:id/status', (req, res) => {
  const { id } = req.params;
  res.json({ message: `PATCH /api/orders/${id}/status - 상태 변경 (구현 예정)` });
});

module.exports = router;
