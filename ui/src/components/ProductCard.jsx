import { useState } from 'react';
import { formatPrice } from '../data/menu';
import './ProductCard.css';

export default function ProductCard({ item, onAddToCart }) {
  const [shot, setShot] = useState(false);
  const [syrup, setSyrup] = useState(false);
  const [imageError, setImageError] = useState(false);

  const optionPrice = (shot ? 500 : 0) + (syrup ? 0 : 0);
  const totalPrice = item.price + optionPrice;
  const showImage = item.image && !imageError;

  const handleAdd = () => {
    onAddToCart({
      productId: item.id,
      name: item.name,
      basePrice: item.price,
      addShot: shot,
      addSyrup: syrup,
      quantity: 1,
    });
  };

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {showImage ? (
          <img
            src={item.image}
            alt={item.name}
            className="product-image"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="product-image-placeholder" aria-hidden>
            <span className="placeholder-icon">☕</span>
          </div>
        )}
      </div>
      <h3 className="product-name">{item.name}</h3>
      <p className="product-price">{formatPrice(totalPrice)}</p>
      <p className="product-desc">{item.description}</p>
      <div className="product-options">
        <label className="option-check">
          <input
            type="checkbox"
            checked={shot}
            onChange={(e) => setShot(e.target.checked)}
          />
          <span>샷 추가 (+500원)</span>
        </label>
        <label className="option-check">
          <input
            type="checkbox"
            checked={syrup}
            onChange={(e) => setSyrup(e.target.checked)}
          />
          <span>시럽 추가 (+0원)</span>
        </label>
      </div>
      <button type="button" className="btn-add" onClick={handleAdd}>
        담기
      </button>
    </article>
  );
}
