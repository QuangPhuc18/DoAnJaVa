import React, { useEffect, useState } from "react";
import axios from "axios";
import "./style.scss"; // Import file style riêng của trang Orders

// --- Cấu hình Axios (Giữ nguyên) ---
const API_URL = "http://localhost:8080";
axios.defaults.baseURL = API_URL;
axios.defaults.headers.common['Content-Type'] = 'application/json';

// --- Interceptors (Giữ nguyên) ---
axios.interceptors.request.use(
    config => {
        console.log("🚀 Request:", config.method.toUpperCase(), config.url);
        console.log("📦 Data:", config.data);
        return config;
    },
    error => {
        console.error("❌ Request Error:", error);
        return Promise.reject(error);
    }
);
axios.interceptors.response.use(
    response => {
        console.log("✅ Response:", response.status, response.data);
        return response;
    },
    error => {
        console.error("❌ Response Error:", error);
        if (error.response) {
            console.error("📛 Status:", error.response.status);
            console.error("📛 Data:", error.response.data);
        }
        return Promise.reject(error);
    }
);
// -------------------------------------------------

// Component con để hiển thị trạng thái
const StatusBadge = ({ status }) => {
    let statusClass = "";
    let statusText = "";

    switch (status) {
        case "PENDING":
            statusClass = "status-pending";
            statusText = "Đang chờ";
            break;
        case "PROCESSING":
            statusClass = "status-processing";
            statusText = "Đang xử lý";
            break;
        case "SHIPPED":
            statusClass = "status-shipped";
            statusText = "Đã giao";
            break;
        case "CANCELLED":
            statusClass = "status-cancelled";
            statusText = "Đã hủy";
            break;
        default:
            statusClass = "status-default";
            statusText = status;
    }

    return <span className={`status-badge ${statusClass}`}>{statusText}</span>;
};


const AdminOrderPage = () => {
    // === THAY ĐỔI: State cho Orders ===
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    // === THAY ĐỔI: Chế độ modal cho Orders ===
    const [modalMode, setModalMode] = useState("view"); // "view", "edit", "delete"
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderDetails, setOrderDetails] = useState(null); // Để lưu chi tiết đơn hàng
    const [formData, setFormData] = useState({ // Chỉ dùng để sửa trạng thái
        status: "",
    });

    // Các trạng thái đơn hàng (giả định)
    const ORDER_STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "CANCELLED"];

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await axios.get("/api/orders"); // <-- API endpoint cho orders
            const list = Array.isArray(res.data) ? res.data : res.data.content || [];
            // === THAY ĐỔI: Map dữ liệu đơn hàng ===
            setOrders(
                list.map(o => ({
                    id: o.id,
                    // Giả sử API trả về tên user hoặc user object
                    customerName: o.user?.fullName || o.user?.username || "Khách vãng lai",
                    status: o.status,
                    total: o.totalAmount,
                    createdAt: o.createdAt
                }))
            );
        } catch (err) {
            console.error(err);
            setError("Không thể tải đơn hàng");
        } finally {
            setLoading(false);
        }
    };

    // Giữ nguyên hàm formatPrice
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    // Hàm format ngày (ví dụ)
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString('vi-VN');
    };

    // === THAY ĐỔI: Hàm mở Modal cho Orders ===
    const handleOpenModal = async (mode, order = null) => {
        setModalMode(mode);
        setSelectedOrder(order);
        setOrderDetails(null); // Reset chi tiết

        if (mode === "edit" && order) {
            // Load trạng thái hiện tại vào form
            setFormData({
                status: order.status || ""
            });
        } else if (mode === "view" && order) {
            // Tải chi tiết đơn hàng khi xem
            try {
                console.log("🔄 Đang tải chi tiết đơn hàng ID:", order.id);
                const res = await axios.get(`/api/orders/${order.id}`); // <-- API endpoint
                setOrderDetails(res.data);
                console.log("✅ Chi tiết đơn hàng:", res.data);
            } catch (err) {
                console.error("❌ Lỗi khi tải chi tiết đơn hàng:", err);
                setError("Không thể tải chi tiết đơn hàng");
            }
        } else if (mode === "delete") {
            // Không cần làm gì thêm
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedOrder(null);
        setOrderDetails(null);
        setFormData({ status: "" });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // === THAY ĐỔI: Hàm Submit (Sửa trạng thái / Xóa) ===
    const handleSubmit = async () => {
        try {
            if (modalMode === "delete") {
                console.log("🗑️ Đang xóa đơn hàng ID:", selectedOrder.id);
                await axios.delete(`/api/orders/${selectedOrder.id}`);
                alert("Xóa đơn hàng thành công!");
            } else if (modalMode === "edit") {
                // Chỉ gửi dữ liệu trạng thái
                const statusData = {
                    status: formData.status
                };

                console.log("✏️ Đang cập nhật trạng thái:", statusData);
                await axios.put(`/api/orders/${selectedOrder.id}/status`, statusData); // <-- API endpoint
                alert("Cập nhật trạng thái thành công!");
            }

            // Tải lại danh sách và đóng modal
            await fetchOrders();
            handleCloseModal();

        } catch (err) {
            console.error("❌ Lỗi:", err);
            if (err.response) {
                alert(`Lỗi: ${err.response.data.message || JSON.stringify(err.response.data)}`);
            } else {
                alert(`Lỗi: ${err.message}`);
            }
        }
    };

    if (loading && !showModal) return <div className="loading">Đang tải...</div>; // Không che modal
    if (error) return <div className="error">{error}</div>;

    return (
        // === THAY ĐỔI: Class CSS chính ===
        <div className="admin-order-page">
            <div className="container">
                {/* Header */}
                <div className="page-header">
                    <h1 className="page-title">Quản lý Đơn hàng</h1>
                    <div className="header-actions">
                        <button className="btn btn-secondary">Quay lại Dashboard</button>
                        {/* === XÓA: Nút Thêm mới === */}
                    </div>
                </div>

                {/* Table */}
                <div className="table-wrapper">
                    {/* === THAY ĐỔI: Class table === */}
                    <table className="order-table">
                        <thead>
                            {/* === THAY ĐỔI: Cột table === */}
                            <tr>
                                <th>Mã ĐH</th>
                                <th>Khách hàng</th>
                                <th>Ngày đặt</th>
                                <th>Tổng tiền</th>
                                <th>Trạng thái</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>
                                    <td>{order.customerName}</td>
                                    <td>{formatDate(order.createdAt)}</td>
                                    <td>{formatPrice(order.total)}</td>
                                    <td>
                                        <StatusBadge status={order.status} />
                                    </td>
                                    <td>
                                        {/* === THAY ĐỔI: Nút hành động === */}
                                        <div className="action-buttons">
                                            <button className="btn btn-view" onClick={() => handleOpenModal("view", order)}>
                                                Xem
                                            </button>
                                            <button className="btn btn-edit" onClick={() => handleOpenModal("edit", order)}>
                                                Sửa
                                            </button>
                                            <button className="btn btn-delete" onClick={() => handleOpenModal("delete", order)}>
                                                Xóa
                                            </button>
                                        </div>
                                        S         </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {/* === THAY ĐỔI: Tiêu đề Modal === */}
                                {modalMode === "view" && "Chi tiết Đơn hàng"}
                                {modalMode === "edit" && "Cập nhật Trạng thái"}
                                {modalMode === "delete" && "Xóa Đơn hàng"}
                            </h2>
                            <button className="modal-close" onClick={handleCloseModal}>×</button>
                        </div>

                        {/* === THAY ĐỔI: Body Modal dựa trên mode === */}
                        <div className="modal-body">
                            {modalMode === "delete" && (
                                <p className="delete-message">
                                    Bạn có chắc chắn muốn xóa đơn hàng <strong>#{selectedOrder?.id}</strong>?
                                </p>
                            )}

                            {modalMode === "edit" && (
                                <form className="order-form">
                                    <div className="form-group">
                                        <label>Trạng thái đơn hàng</label>
                                        <select
                                            name="status"
                                            value={formData.status}
                                            _ onChange={handleInputChange}
                                        >
                                            <option value="">Chọn trạng thái</option>
                                            {ORDER_STATUSES.map(status => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                            nbsp;       </select>
                                    </div>
                                </form>
                            )}

                            {modalMode === "view" && (
                                <div className="order-details-view">
                                    {loading && !orderDetails && <div className="loading">Đang tải chi tiết...</div>}
                                    {orderDetails && (
                                        <>
                                            <p><strong>Mã ĐH:</strong> #{orderDetails.id}</p>
                                            <p><strong>Khách hàng:</strong> {orderDetails.user?.fullName || "N/A"}</p>
                                            <p><strong>Email:</strong> {orderDetails.user?.email || "N/A"}</p>
                                            <p><strong>Ngày đặt:</strong> {formatDate(orderDetails.createdAt)}</p>
                                            <p><strong>Trạng thái:</strong> <StatusBadge status={orderDetails.status} /></p>
                                            <p><strong>Tổng tiền:</strong> {formatPrice(orderDetails.totalAmount)}</p>

                                            <h4 className="item-list-title">Danh sách sản phẩm</h4>
                                            <ul className="item-list">
                                                {orderDetails.orderItems.map(item => (
                                                    <li key={item.id}>
                                                        <span className="item-name">{item.product?.nameProduct || "Sản phẩm"} (x{item.quantity})</span>
                                                        <span className="item-price">{formatPrice(item.price)}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={handleCloseModal}>
                                {/* Nút Hủy / Đóng */}
                                {modalMode === "view" ? "Đóng" : "Hủy"}
                            </button>

                            {/* Chỉ hiển thị nút chính khi không phải "view" */}
                            {modalMode !== "view" && (
                                <button
                                    className={`btn ${modalMode === "delete" ? "btn-delete" : "btn-primary"}`}
                                    onClick={handleSubmit}
                                >
                                    {modalMode === "delete" ? "Xóa" : "Cập nhật"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrderPage;