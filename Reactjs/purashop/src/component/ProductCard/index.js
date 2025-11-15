import { memo } from "react";
import { AiOutlineEye, AiOutlineShoppingCart } from "react-icons/ai";
import { generatePath, Link, useNavigate } from 'react-router-dom';
import { formater } from './../../utils/fomater';
import "./style.scss";
import { ROUTERS } from "utils/router";

const ProductCard = ({ id, img, price, name }) => {
  const navigate = useNavigate();

  // ✅ Xử lý URL ảnh từ backend
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return '/placeholder.png';
    
    // Nếu là đường dẫn tuyệt đối (http/https)
    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }
    
    // Nếu là đường dẫn tương đối từ backend
    if (imageUrl.startsWith('/')) {
      return `http://localhost:8080${imageUrl}`;
    }
    
    // Nếu không có prefix
    return `http://localhost:8080/${imageUrl}`;
  };

  // Click vào ảnh hoặc tên => chi tiết
  const goToDetail = () => {
    navigate(generatePath(ROUTERS.USER.PRODUCT, { id }));
  };

  // ✅ Thêm vào giỏ hàng (sử dụng localStorage tạm thời)
  const addToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      // Lấy giỏ hàng hiện tại
      const cart = JSON.parse(localStorage.getItem("cart")) || [];
      
      // Kiểm tra sản phẩm đã có trong giỏ chưa
      const existingItem = cart.find(item => item.id === id);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({ 
          id, 
          name, 
          price, 
          img: getImageUrl(img), 
          quantity: 1 
        });
      }
      
      localStorage.setItem("cart", JSON.stringify(cart));
      
      // Hiển thị thông báo thành công
      alert(`Đã thêm "${name}" vào giỏ hàng!`);
      
      // Có thể dispatch event để update số lượng giỏ hàng ở header
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      console.error('Lỗi khi thêm vào giỏ hàng:', error);
      alert('Có lỗi xảy ra. Vui lòng thử lại!');
    }
  };

  return (
    <div className="featured_full">
      <div className="Featured_item">
        <div
          className="Featured_item_pic"
          style={{ backgroundImage: `url(${getImageUrl(img)})` }}
          onClick={goToDetail}
        >
          <ul className="Featured_item_pic_hover">
            <li>
              <Link to={generatePath(ROUTERS.USER.PRODUCT, { id })}>
                <AiOutlineEye />
              </Link>
            </li>
            <li>
              <button 
                className="cart-btn" 
                onClick={addToCart}
                type="button"
              >
                <AiOutlineShoppingCart />
              </button>
            </li>
          </ul>
        </div>

        <div className="Featured_item_text">
          <h6>
            <Link to={generatePath(ROUTERS.USER.PRODUCT, { id })}>
              {name}
            </Link>
          </h6>
          <h5>{formater(price)}</h5>
        </div>
      </div>
    </div>
  );
};

export default memo(ProductCard);