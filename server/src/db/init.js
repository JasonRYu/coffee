// DB 초기화 스크립트: schema + seed 실행
// 사용법: node src/db/init.js
require('dotenv').config();
const { execSync } = require('child_process');
const path = require('path');

const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;

const psql = (file) => {
  const filePath = path.join(__dirname, file);
  execSync(
    `PGPASSWORD="${DB_PASSWORD}" psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -f "${filePath}"`,
    { stdio: 'inherit' }
  );
};

(async () => {
  try {
    console.log('스키마 생성 중...');
    psql('schema.sql');
    console.log('시드 데이터 삽입 중...');
    psql('seed.sql');
    console.log('DB 초기화 완료!');
  } catch (e) {
    console.error('DB 초기화 실패:', e.message);
    process.exit(1);
  }
})();
