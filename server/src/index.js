require('dotenv').config();
const express = require('express');
const cors = require('cors');

const menusRouter = require('./routes/menus');
const ordersRouter = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 4000;

// 미들웨어
app.use(cors({
  origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
}));
app.use(express.json());

// 라우터
app.use('/api/menus', menusRouter);
app.use('/api/orders', ordersRouter);

// 헬스 체크
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'COZY 서버가 실행 중입니다.' });
});

// 404 처리
app.use((req, res) => {
  res.status(404).json({ error: '요청한 경로를 찾을 수 없습니다.' });
});

// 전역 에러 핸들러
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '서버 내부 오류가 발생했습니다.' });
});

app.listen(PORT, async () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
  const pool = require('./db');
  try {
    await pool.query('SELECT 1');
    console.log('DB 연결 성공 (cozy_db)');
  } catch (err) {
    console.error('DB 연결 실패:', err.message);
  }
});
