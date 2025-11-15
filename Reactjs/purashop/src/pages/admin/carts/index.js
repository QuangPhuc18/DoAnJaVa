import React, { useEffect, useState } from "react";
import axios from "axios";
import "./style.scss";

const API_URL = "http://localhost:8080";
axios.defaults.baseURL = API_URL;
axios.defaults.headers.common["Content-Type"] = "application/json";

const AdminCartPage = () => {
  const [carts, setCarts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("view"); // "view" hoặc "delete"
  const [selectedCart, setSelectedCart] = useState(null);
  const [cartDetails, setCartDetails] = useState(null);

  useEffect(() => {
    fetchCarts();
  }, []);

  const fetchCarts = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/carts"); // GET danh sách cart
      const list = Array.isArray(res.data) ? res.data : res.data.content || [];
      setCarts(
        list.map(c => ({
          id: c.id,
          createdAt: c.created_at,
          userName: c.user?.fullName || c.user?.username || "N/A",
          itemCount: c.cartItems?.length || 0,
          totalPrice: c.totalPrice || 0
        }))
      );
    } catch (err) {
      console.error(err);
      setError("Không thể tải danh sách giỏ hàng");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = price => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price);
  const formatDate = date => new Date(date).toLocaleString("vi-VN");

  const handleOpenModal = async (mode, cart = null) => {
    setModalMode(mode);
    setSelectedCart(cart);
    setCartDetails(null);

    if (mode === "view" && cart) {
      try {
        const res = await axios.get(`/api/carts/${cart.id}`);
        setCartDetails(res.data);
      } catch (err) {
        console.error("❌ Lỗi tải chi tiết giỏ hàng:", err);
        setError("Không thể tải chi tiết giỏ hàng");
      }
    }

    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedCart(null);
    setCartDetails(null);
  };

  const handleDelete = async () => {
    if (!selectedCart) return;
    try {
      await axios.delete(`/api/carts/${selectedCart.id}`);
      alert("Xóa giỏ hàng thành công!");
      fetchCarts();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      alert("Xóa giỏ hàng thất bại");
    }
  };

  if (loading && !showModal) return <div className="loading">Đang tải...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="admin-cart-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Quản lý Giỏ hàng</h1>
        </div>

        <div className="table-wrapper">
          <table className="product-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Ngày tạo</th>
                <th>Người dùng</th>
                <th>Số lượng SP</th>
                <th>Tổng tiền</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {carts.map(cart => (
                <tr key={cart.id}>
                  <td>#{cart.id}</td>
                  <td>{formatDate(cart.createdAt)}</td>
                  <td>{cart.userName}</td>
                  <td>{cart.itemCount}</td>
                  <td>{formatPrice(cart.totalPrice)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn btn-view" onClick={() => handleOpenModal("view", cart)}>Xem</button>
                      <button className="btn btn-delete" onClick={() => handleOpenModal("delete", cart)}>Xóa</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{modalMode === "view" ? "Chi tiết Giỏ hàng" : "Xóa Giỏ hàng"}</h2>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <div className="modal-body">
              {modalMode === "delete" ? (
                <p>Bạn có chắc chắn muốn xóa giỏ hàng #{selectedCart?.id}?</p>
              ) : (
                cartDetails && (
                  <>
                    <p><strong>ID:</strong> #{cartDetails.id}</p>
                    <p><strong>Ngày tạo:</strong> {formatDate(cartDetails.created_at)}</p>
                    <p><strong>Người dùng:</strong> {cartDetails.user?.fullName || "N/A"}</p>
                    <p><strong>Tổng tiền:</strong> {formatPrice(cartDetails.totalPrice)}</p>
                    <h4>Danh sách sản phẩm</h4>
                    <ul>
                      {cartDetails.cartItems.map(item => (
                        <li key={item.id}>
                          {item.product?.nameProduct || "Sản phẩm"} x{item.quantity} - {formatPrice(item.price * item.quantity)}
                        </li>
                      ))}
                    </ul>
                  </>
                )
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseModal}>Hủy</button>
              {modalMode === "delete" && <button className="btn btn-delete" onClick={handleDelete}>Xóa</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCartPage;
