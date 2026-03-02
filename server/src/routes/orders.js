const express = require('express');
const router = express.Router();
const pool = require('../db');

const STATUS_TRANSITIONS = {
  '주문 접수': '제조 중',
  '제조 중': '제조 완료',
};

// 주문 목록에 items를 합쳐서 반환하는 공통 쿼리
async function fetchOrdersWithItems(client, whereClause = '', params = []) {
  const query = `
    SELECT
      o.id,
      o.status,
      o.total_price,
      o.created_at,
      COALESCE(
        json_agg(
          json_build_object(
            'menu_id',    oi.menu_id,
            'menu_name',  m.name,
            'quantity',   oi.quantity,
            'add_shot',   oi.add_shot,
            'add_syrup',  oi.add_syrup,
            'item_price', oi.item_price
          ) ORDER BY oi.id
        ) FILTER (WHERE oi.id IS NOT NULL),
        '[]'
      ) AS items
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN menus m ON oi.menu_id = m.id
    ${whereClause}
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `;
  const { rows } = await (client || pool).query(query, params);
  return rows;
}

// GET /api/orders - 주문 목록 조회 (상태 필터 선택)
router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    const params = [];
    const whereClause = status ? (params.push(status), 'WHERE o.status = $1') : '';
    const rows = await fetchOrdersWithItems(null, whereClause, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id - 주문 단건 조회
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const rows = await fetchOrdersWithItems(null, 'WHERE o.id = $1', [id]);
    if (!rows.length) {
      return res.status(404).json({ error: '주문을 찾을 수 없습니다.' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/orders - 주문 생성 (재고 차감 포함, 트랜잭션)
router.post('/', async (req, res, next) => {
  const { items, total_price } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0 || total_price == null) {
    return res.status(400).json({ error: '필수 항목(items, total_price)이 누락되었습니다.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 재고 확인
    for (const item of items) {
      const { rows } = await client.query(
        'SELECT id, name, stock FROM menus WHERE id = $1',
        [item.menu_id]
      );
      if (!rows.length) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `메뉴 ID ${item.menu_id}를 찾을 수 없습니다.` });
      }
      if (rows[0].stock < item.quantity) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: `'${rows[0].name}' 재고가 부족합니다.` });
      }
    }

    // 주문 생성
    const { rows: orderRows } = await client.query(
      'INSERT INTO orders (total_price) VALUES ($1) RETURNING *',
      [total_price]
    );
    const order = orderRows[0];

    // 주문 항목 저장 및 재고 차감
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_id, quantity, add_shot, add_syrup, item_price)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, item.menu_id, item.quantity, item.add_shot, item.add_syrup, item.item_price]
      );
      await client.query(
        'UPDATE menus SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.menu_id]
      );
    }

    await client.query('COMMIT');

    // 생성된 주문 전체 데이터 반환
    const rows = await fetchOrdersWithItems(null, 'WHERE o.id = $1', [order.id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

// PATCH /api/orders/:id/status - 주문 상태 변경
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status: newStatus } = req.body;

    const { rows } = await pool.query(
      'SELECT id, status FROM orders WHERE id = $1',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: '주문을 찾을 수 없습니다.' });
    }

    const currentStatus = rows[0].status;
    const allowedNext = STATUS_TRANSITIONS[currentStatus];

    if (!allowedNext) {
      return res.status(400).json({ error: `'${currentStatus}' 상태는 더 이상 변경할 수 없습니다.` });
    }
    if (newStatus !== allowedNext) {
      return res.status(400).json({
        error: `'${currentStatus}' → '${newStatus}' 상태 전환은 허용되지 않습니다. 다음 가능한 상태: '${allowedNext}'`,
      });
    }

    const { rows: updated } = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING id, status',
      [newStatus, id]
    );
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
