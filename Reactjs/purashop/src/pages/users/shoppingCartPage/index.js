// import { memo } from 'react';
// import Breadcrumb from '../theme/breadcrumb';
// import "./style.scss"
// import { formater } from 'utils/fomater';
// import { Quantity } from 'component';
// import { FaTrashCan } from "react-icons/fa6";
// import { useNavigate } from 'react-router-dom';
// import { ROUTERS } from 'utils/router';
// const ShoppingCartPage = () => {
//     const navigate= useNavigate()
//     return <>
//         <Breadcrumb name="Giỏ hàng" />
//         <div className='container'>
//             <div>
//                 <div className='table_cart'>
//                     <table>
//                         <thead>
//                             <tr>
//                                 <th>Tên</th>
//                                 <th>Giá</th>
//                                 <th>Số lượng</th>
//                                 <th>Thành tiền</th>
//                                 <th />

//                             </tr>
//                         </thead>
//                         <tbody>
//                             <tr>
//                                 <td className='shopping_cart_item'>
//                                     <img />
//                                     <h4>Tên sản phẩm 1</h4>
//                                 </td>
//                                 <td>{formater(2000000)}</td>
//                                 <td><Quantity quantity="2" hasAddToCard={false} /></td>
//                                 <td>{formater(4000000)}</td>
//                                 <td className='icon_close'>
//                                     <FaTrashCan />
//                                 </td>
//                             </tr>
//                         </tbody>
//                     </table>

//                 </div>
//             </div>
//             <div className='row '>
//                 <div className='col-lg-6 col-md-12 col-sm-12 col-xs-12'>
//                     <div className='shopping_continue'>
//                         <h3>Mã giảm giá</h3>
//                         <div className='shopping_discount'>
//                             <input type='text' placeholder='Nhập mã giảm giá' />
//                             <button className='button_submit'>Áp dụng</button>

//                         </div>
//                     </div>
//                 </div>
//                 <div className='col-lg-6 col-md-12 col-sm-12 col-xs-12'>
//                     <div className='shopping_checkout'>
//                         <h2>Tổng đơn:</h2>
//                         <ul>
//                             <li> Số lượng:<span>{2}</span></li>
//                             <li> Thành tiền:<span>{formater(3990000)}</span></li>

//                         </ul>
//                         <button type='button' className='button_submit' onClick={()=>navigate(ROUTERS.USER.CHECKOUT)}>
//                             Thanh toán
//                         </button>

//                     </div>
//                 </div>
//             </div>
//         </div>
//     </>
// }


// export default memo(ShoppingCartPage);
import { memo, useEffect, useState } from 'react';
import Breadcrumb from '../theme/breadcrumb';
import "./style.scss";
import { formater } from 'utils/fomater';
import { Quantity } from 'component';
import { FaTrashCan } from "react-icons/fa6";
import { useNavigate } from 'react-router-dom';
import { ROUTERS } from 'utils/router';
import axios from 'axios';

const ShoppingCartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [totalQty, setTotalQty] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  // 🧠 Load giỏ hàng từ API
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const token = localStorage.getItem("jwt-token");
        const res = await axios.get("http://localhost:8080/api/cart", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // ⚙️ Lấy danh sách items từ response
        setCartItems(res.data.items || []);

        // ⚙️ Cập nhật tổng tiền từ server (nếu có)
        setTotalPrice(res.data.totalPrice || 0);
      } catch (err) {
        console.error("❌ Lỗi khi tải giỏ hàng:", err);
      }
    };
    fetchCart();
  }, []);

  // 🔁 Tính tổng số lượng (phía client)
  useEffect(() => {
    const qty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    setTotalQty(qty);
  }, [cartItems]);

  // ❌ Xóa sản phẩm khỏi giỏ hàng
  const handleRemove = async (cartItemId) => {
    try {
      const token = localStorage.getItem("jwt-token");
      await axios.delete(`http://localhost:8080/api/cart/remove/${cartItemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems(cartItems.filter(item => item.id !== cartItemId));
    } catch (err) {
      console.error("❌ Lỗi khi xóa sản phẩm:", err);
    }
  };

  // 🧮 Nếu giỏ hàng trống
  if (!cartItems || cartItems.length === 0) {
    return (
      <>
        <Breadcrumb name="Giỏ hàng" />
        <div className="container">
          <p>🛒 Giỏ hàng của bạn đang trống.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Breadcrumb name="Giỏ hàng" />
      <div className='container'>
        <div className='table_cart'>
          <table>
            <thead>
              <tr>
                <th>Tên</th>
                <th>Giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
                <th />
              </tr>
            </thead>
<tbody>
  {cartItems.map(item => (
    <tr key={item.id}>
      <td className='shopping_cart_item'>
        <img src={item.imageUrl} alt={item.productName} />
        <h4>{item.productName}</h4>
      </td>
      <td>{formater(item.pricePerItem)}</td>
      <td>
        <Quantity
          value={item.quantity}
          hasAddToCard={false}
        />
      </td>
      <td>{formater(item.pricePerItem * item.quantity)}</td>
      <td className='icon_close'>
        <FaTrashCan onClick={() => handleRemove(item.id)} />
      </td>
    </tr>
  ))}
</tbody>
          </table>
        </div>

        <div className='row'>
          <div className='col-lg-6'>
            <div className='shopping_continue'>
              <h3>Mã giảm giá</h3>
              <div className='shopping_discount'>
                <input type='text' placeholder='Nhập mã giảm giá' />
                <button className='button_submit'>Áp dụng</button>
              </div>
            </div>
          </div>

          <div className='col-lg-6'>
            <div className='shopping_checkout'>
              <h2>Tổng đơn:</h2>
              <ul>
                <li>Số lượng: <span>{totalQty}</span></li>
                <li>Thành tiền: <span>{formater(totalPrice)}</span></li>
              </ul>
              <button
                type='button'
                className='button_submit'
                onClick={() => navigate(ROUTERS.USER.CHECKOUT)}
              >
                Thanh toán
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default memo(ShoppingCartPage);
