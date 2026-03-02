-- COZY 커피 주문 앱 데이터베이스 스키마

-- UUID 생성 확장 활성화
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Menus 테이블
CREATE TABLE IF NOT EXISTS menus (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  description TEXT,
  price       INTEGER       NOT NULL CHECK (price >= 0),
  image_url   VARCHAR(500),
  stock       INTEGER       NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Options 테이블 (메뉴에 연결된 옵션)
CREATE TABLE IF NOT EXISTS options (
  id       SERIAL PRIMARY KEY,
  menu_id  INTEGER      NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  name     VARCHAR(100) NOT NULL,
  price    INTEGER      NOT NULL DEFAULT 0 CHECK (price >= 0)
);

-- Orders 테이블
CREATE TABLE IF NOT EXISTS orders (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  status      VARCHAR(20)  NOT NULL DEFAULT '주문 접수'
                           CHECK (status IN ('주문 접수', '제조 중', '제조 완료')),
  total_price INTEGER      NOT NULL CHECK (total_price >= 0),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- OrderItems 테이블 (주문과 메뉴 연결)
CREATE TABLE IF NOT EXISTS order_items (
  id         SERIAL  PRIMARY KEY,
  order_id   UUID    NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_id    INTEGER NOT NULL REFERENCES menus(id),
  quantity   INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  add_shot   BOOLEAN NOT NULL DEFAULT false,
  add_syrup  BOOLEAN NOT NULL DEFAULT false,
  item_price INTEGER NOT NULL CHECK (item_price >= 0)
);
