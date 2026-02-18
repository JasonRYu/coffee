// PRD 기준: 커피 메뉴 (Ice 아메리카노, Hot 아메리카노, Ice 라떼, Hot 라떼)
// 옵션: 샷 추가 +500원, 시럽 추가 +0원
// 이미지: Pexels 무료 사진 (public/images)
export const MENU_ITEMS = [
  { id: 'ice-americano', name: 'Ice 아메리카노', price: 4000, description: '시원한 아이스 아메리카노', image: '/images/ice-americano.png' },
  { id: 'hot-americano', name: 'Hot 아메리카노', price: 4000, description: '따뜻한 핫 아메리카노', image: '/images/hot-americano.jpg' },
  { id: 'ice-latte', name: 'Ice 라떼', price: 5000, description: '시원한 아이스 카페라떼', image: '/images/ice-latte.png' },
  { id: 'hot-latte', name: 'Hot 라떼', price: 5000, description: '따뜻한 핫 카페라떼', image: '/images/hot-latte.jpg' },
];

export const OPTIONS = [
  { id: 'shot', name: '샷 추가', price: 500 },
  { id: 'syrup', name: '시럽 추가', price: 0 },
];

export function formatPrice(price) {
  return `${Number(price).toLocaleString()}원`;
}
