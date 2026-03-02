-- COZY 초기 메뉴 및 옵션 데이터

-- 기존 데이터 초기화 (재실행 시 중복 방지)
TRUNCATE options, menus RESTART IDENTITY CASCADE;

-- 메뉴 삽입
INSERT INTO menus (name, description, price, image_url, stock) VALUES
  ('Ice 아메리카노', '시원한 아이스 아메리카노', 4000, '/images/ice-americano.png', 10),
  ('Hot 아메리카노', '따뜻한 핫 아메리카노',    4000, '/images/hot-americano.jpg', 10),
  ('Ice 라떼',      '시원한 아이스 카페라떼',   5000, '/images/ice-latte.png',     10),
  ('Hot 라떼',      '따뜻한 핫 카페라떼',       5000, '/images/hot-latte.jpg',     10);

-- 옵션 삽입 (각 메뉴에 동일하게 샷 추가 / 시럽 추가)
INSERT INTO options (menu_id, name, price)
SELECT id, '샷 추가',  500 FROM menus;

INSERT INTO options (menu_id, name, price)
SELECT id, '시럽 추가', 0 FROM menus;
