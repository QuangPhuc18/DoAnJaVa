import { memo, useEffect, useState } from 'react';
import Breadcrumb from '../theme/breadcrumb';
import "./style.scss";
import { formater } from 'utils/fomater';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

const CheckOutPage = () => {
  const [cartItems, setCartItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState('cod');
  const [formData, setFormData] = useState({
    fullName: '',
    address: '',
    phone: '',
    email: '',
    note: ''
  });
  const [isProcessingVNPay, setIsProcessingVNPay] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Xử lý VNPay callback khi quay về từ VNPay
  useEffect(() => {
    const handleVNPayCallback = async () => {
      const urlParams = new URLSearchParams(location.search);
      const vnpParams = {};

      // Lấy tất cả params từ URL
      for (const [key, value] of urlParams.entries()) {
        if (key.startsWith('vnp_')) {
          vnpParams[key] = value;
        }
      }

      // Nếu có params từ VNPay
      if (Object.keys(vnpParams).length > 0 && !isProcessingVNPay) {
        setIsProcessingVNPay(true);
        console.log("🔄 Đang xử lý callback từ VNPay...");
        console.log("📦 VNPay params:", vnpParams);

        try {
          const token = localStorage.getItem("jwt-token");

          console.log("📡 Gọi API: POST /api/payment/vnpay/complete");

          // Gọi API backend để lưu vào DB
          // ✅ Đúng — VNPay dùng redirect GET nên ta gọi GET
          const response = await axios.get(
            "http://localhost:8080/api/payment/vnpay/complete",
            {
              params: vnpParams,
              headers: {
                Authorization: `Bearer ${token}`,
              }
            }
          );


          console.log("✅ Response từ backend:", response.data);

          if (response.data.success) {
            alert(`Thanh toán thành công! Mã đơn hàng: ${response.data.orderId}`);
            // Xóa cart và reset form
            setCartItems([]);
            setTotalPrice(0);
            setFormData({
              fullName: '',
              address: '',
              phone: '',
              email: '',
              note: ''
            });
            // Clear URL params
            navigate('/thanh-toan', { replace: true });
          } else {
            alert(`Thanh toán thất bại: ${response.data.message}`);
            navigate('/thanh-toan', { replace: true });
          }

        } catch (error) {
          console.error("❌ Lỗi khi xử lý callback:", error);
          console.error("❌ Error response:", error.response?.data);
          alert("Có lỗi xảy ra khi xử lý thanh toán. Vui lòng liên hệ hỗ trợ.");
          navigate('/thanh-toan', { replace: true });
        } finally {
          setIsProcessingVNPay(false);
        }
      }
    };

    handleVNPayCallback();
  }, [location.search, isProcessingVNPay, navigate]);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const token = localStorage.getItem("jwt-token");
        const res = await axios.get("http://localhost:8080/api/cart", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const items = res.data.items || [];
        setCartItems(items);
        const total = items.reduce((sum, item) => sum + item.pricePerItem * item.quantity, 0);
        setTotalPrice(total);
      } catch (err) {
        console.error("❌ Lỗi khi tải giỏ hàng:", err);
      }
    };

    fetchCart();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleOrderClick = () => {
    if (!formData.fullName || !formData.address || !formData.phone || !formData.email) {
      alert('Vui lòng điền đầy đủ thông tin bắt buộc!');
      return;
    }
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = async () => {
    try {
      const token = localStorage.getItem("jwt-token");

      if (!cartItems || cartItems.length === 0) {
        alert("Giỏ hàng trống!");
        return;
      }

      if (selectedPayment === 'vnpay') {
        // ✅ Format đúng cho VNPay backend
        const vnpayData = {
          customerName: formData.fullName,
          shippingAddress: formData.address,
          items: cartItems.map(item => ({
            productId: item.product?.id || item.productId || item.id,
            quantity: item.quantity
          }))

        };

        console.log("🚀 Sending to VNPay:", vnpayData);

        const res = await axios.post(
          "http://localhost:8080/api/payment/vnpay/create",
          vnpayData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        console.log("✅ VNPay Response:", res.data);

        if (res.data.paymentUrl) {
          // Redirect đến VNPay
          window.location.href = res.data.paymentUrl;
        } else {
          alert('Không thể tạo link VNPay. Vui lòng thử lại.');
        }

      } else {
        // COD: giữ nguyên format cũ cho endpoint /api/orders
        const orderData = {
          customerName: formData.fullName,
          shippingAddress: formData.address,
          note: formData.note,
          paymentMethod: selectedPayment,
          items: cartItems.map(item => ({
            product: { id: item.productId ?? item.id },
            quantity: item.quantity
          }))
        };

        console.log("🚀 Sending COD order:", orderData);

        await axios.post(
          "http://localhost:8080/api/orders",
          orderData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert('Đặt hàng thành công!');
        setShowPaymentModal(false);
        setCartItems([]);
        setTotalPrice(0);
      }

    } catch (err) {
      console.error("❌ Lỗi khi đặt hàng:", err);
      console.error("📛 Response:", err.response?.data);
      alert('Có lỗi xảy ra: ' + (err.response?.data || err.message));
    }
  };

  return (
    <>
      <Breadcrumb name="Thanh toán" />
      <div className='container'>
        <div className='row'>
          <div className='col-lg-6 col-md-12 col-sm-12 col-xs-12'>
            <div className='checkout_input'>
              <label>Họ và tên:<span className='required'>*</span></label>
              <input
                type='text'
                name='fullName'
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder='Nhập họ và tên'
              />
            </div>
            <div className='checkout_input'>
              <label>Địa chỉ:<span className='required'>*</span></label>
              <input
                type='text'
                name='address'
                value={formData.address}
                onChange={handleInputChange}
                placeholder='Nhập địa chỉ'
              />
            </div>
            <div className='checkout_input_group'>
              <div className='checkout_input'>
                <label>Điện thoại:<span className='required'>*</span></label>
                <input
                  type='text'
                  name='phone'
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder='Nhập số điện thoại'
                />
              </div>
              <div className='checkout_input'>
                <label>Email:<span className='required'>*</span></label>
                <input
                  type='text'
                  name='email'
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder='Nhập Email'
                />
              </div>
            </div>
            <div className='checkout_input'>
              <label>Ghi chú:</label>
              <textarea
                rows={15}
                name='note'
                value={formData.note}
                onChange={handleInputChange}
                placeholder='Nhập ghi chú'
              />
            </div>
          </div>

          <div className='col-lg-6 col-md-12 col-sm-12 col-xs-12'>
            <div className='checkout_order'>
              <h3>Đơn hàng</h3>
              <ul>
                {cartItems.map(item => (
                  <li key={item.id}>{item.productName} x {item.quantity}</li>
                ))}
                <li><h4>Mã giảm giá</h4></li>
                <li className='checkout_order_subtotal'>
                  <h3>Tổng đơn</h3>
                  <b>{formater(totalPrice)}</b>
                </li>
              </ul>
              <button
                type='button'
                className='button_submit'
                onClick={handleOrderClick}
              >
                Đặt hàng
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className='payment_modal_overlay' onClick={() => setShowPaymentModal(false)}>
          <div className='payment_modal' onClick={(e) => e.stopPropagation()}>
            <div className='payment_modal_header'>
              <h3>Chọn phương thức thanh toán</h3>
              <button className='close_button' onClick={() => setShowPaymentModal(false)}>×</button>
            </div>

            <div className='payment_modal_body'>
              <div
                className={`payment_option ${selectedPayment === 'cod' ? 'active' : ''}`}
                onClick={() => setSelectedPayment('cod')}
              >
                <div className='payment_radio'>
                  <input type='radio' name='payment' checked={selectedPayment === 'cod'} onChange={() => setSelectedPayment('cod')} />
                </div>
                <div className='payment_info'>
                  <h4>Thanh toán khi nhận hàng (COD)</h4>
                  <p>Thanh toán bằng tiền mặt khi nhận hàng</p>
                </div>
                <div className='payment_icon'>💵</div>
              </div>

              <div
                className={`payment_option ${selectedPayment === 'vnpay' ? 'active' : ''}`}
                onClick={() => setSelectedPayment('vnpay')}
              >
                <div className='payment_radio'>
                  <input type='radio' name='payment' checked={selectedPayment === 'vnpay'} onChange={() => setSelectedPayment('vnpay')} />
                </div>
                <div className='payment_info'>
                  <h4>Thanh toán qua VNPay</h4>
                  <p>Thanh toán bằng thẻ ATM, Visa, MasterCard...</p>
                </div>
                <div className='payment_icon'>
                  <img
                    src='https://vnpay.vn/s1/statics.vnpay.vn/2023/9/06ncktiwd6dc1694418196384.png'
                    alt='VNPay Logo'
                    style={{ height: '40px' }}
                  />
                </div>
              </div>
            </div>

            <div className='payment_modal_footer'>
              <button className='button_cancel' onClick={() => setShowPaymentModal(false)}>Hủy</button>
              <button className='button_confirm' onClick={handleConfirmPayment}>Xác nhận thanh toán</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default memo(CheckOutPage);