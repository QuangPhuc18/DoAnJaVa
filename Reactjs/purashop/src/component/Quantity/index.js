import { memo } from "react";
import "./style.scss";

const Quantity = ({ value = 1, onChange, onClick, hasAddToCard = true }) => {

  // giảm số lượng
  const decreaseQty = () => {
    if (value > 1) {
      onChange(value - 1);
    }
  };

  // tăng số lượng
  const increaseQty = () => {
    onChange(value + 1);
  };

  // khi nhập số trực tiếp
  const handleChange = (e) => {
    const newValue = Number(e.target.value);
    if (newValue >= 1) {
      onChange(newValue);
    }
  };

  return (
    <div className="quantity_container">
      <div className="quantity">
        <span className="qtybtn" onClick={decreaseQty}>-</span>
        <input
          type="number"
          value={value}
          onChange={handleChange}
          min="1"
        />
        <span className="qtybtn" onClick={increaseQty}>+</span>
      </div>

      {hasAddToCard && (
        <button
          type="button"
          className="button-submit"
          onClick={onClick} // ✅ Gọi hàm addToCart từ ProductDetailPage
        >
          Thêm giỏ hàng
        </button>
      )}
    </div>
  );
};

export default memo(Quantity);
