import React, { useEffect, useState } from "react";
import axios from "axios";
import "./style.scss"; // Import file style.scss riêng của categories

// Cấu hình axios - Dùng full URL
const API_URL = "http://localhost:8080";
axios.defaults.baseURL = API_URL;
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Interceptor để debug (Giữ nguyên)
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
        } else if (error.request) {
            console.error("📛 No response received:", error.request);
        } else {
            console.error("📛 Error:", error.message);
        }
        return Promise.reject(error);
    }
);

const AdminCategoriesPage = () => {
    // === THAY ĐỔI: State cho Categories ===
    const [categories, setCategories] = useState([]); // State chính
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("add"); // "add", "edit", "delete"
    const [selectedCategory, setSelectedCategory] = useState(null); // Đổi từ product
    const [formData, setFormData] = useState({ // Form rất đơn giản
        name: "",
    });

    // === THAY ĐỔI: useEffect chỉ fetch categories ===
    useEffect(() => {
        fetchCategories();
    }, []);

    // === THAY ĐỔI: Hàm fetch chính ===
    const fetchCategories = async () => {
        setLoading(true);
        try {
            // Dùng đường dẫn tương đối (vì đã có baseURL)
            const res = await axios.get("/api/categories");
            const list = Array.isArray(res.data) ? res.data : res.data.content || [];
            setCategories(list);
        } catch (err) {
            console.error("Lỗi khi tải categories:", err);
            setError("Không thể tải danh mục");
        } finally {
            setLoading(false);
        }
    };

    // === XÓA: Hàm formatPrice (không cần) ===

    // === THAY ĐỔI: Hàm mở Modal (đơn giản hơn) ===
    const handleOpenModal = (mode, category = null) => {
        setModalMode(mode);
        setSelectedCategory(category);

        if (mode === "edit" && category) {
            // Category đơn giản, chỉ cần set form từ object có sẵn
            // không cần fetch chi tiết
            setFormData({
                name: category.name || ""
            });
        } else if (mode === "add") {
            // Reset form cho "add"
            setFormData({
                name: ""
            });
        }
        // Với mode "delete", không cần set form
        setShowModal(true);
    };

    // === THAY ĐỔI: Hàm đóng Modal (đơn giản hơn) ===
    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedCategory(null);
        setFormData({
            name: "",
        });
    };

    // === GIỮ NGUYÊN: Hàm handle input change ===
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // === THAY ĐỔI: Hàm handleSubmit (đơn giản hơn) ===
    const handleSubmit = async () => {
        try {
            if (modalMode === "delete") {
                console.log("🗑️ Đang xóa danh mục ID:", selectedCategory.id);
                await axios.delete(`/api/categories/${selectedCategory.id}`);
                alert("Xóa danh mục thành công!");

            } else if (modalMode === "add") {
                const categoryData = {
                    name: formData.name
                };

                console.log("➕ Đang thêm danh mục:", categoryData);
                await axios.post("/api/categories", categoryData);
                alert("Thêm danh mục thành công!");

            } else if (modalMode === "edit") {
                const categoryData = {
                    id: selectedCategory.id, // Cần ID để biết sửa cái nào
                    name: formData.name
                };

                console.log("✏️ Đang cập nhật danh mục:", categoryData);
                await axios.put(`/api/categories/${selectedCategory.id}`, categoryData);
                alert("Cập nhật danh mục thành công!");
            }

            // Tải lại danh sách và đóng modal
            await fetchCategories();
            handleCloseModal();

        } catch (err) {
            console.error("❌ Lỗi:", err);
            if (err.response) {
                console.error("📛 Chi tiết lỗi:", err.response.data);
                alert(`Lỗi: ${err.response.data.message || JSON.stringify(err.response.data)}`);
            } else if (err.request) {
                console.error("📛 Không nhận được response từ server");
                alert("Lỗi: Không thể kết nối đến server.");
            } else {
                console.error("📛 Lỗi:", err.message);
                alert(`Lỗi: ${err.message}`);
            }
        }
    };

    // === GIỮ NGUYÊN: Loading / Error ===
    if (loading) return <div className="loading">Đang tải...</div>;
    if (error) return <div className="error">{error}</div>;

    // === THAY ĐỔI: JSX (HTML) ===
    return (
        // Đổi class chính
        <div className="admin-category-page">
            <div className="container">
                {/* Header */}
                <div className="page-header">
                    {/* Đổi tiêu đề */}
                    <h1 className="page-title">Quản lý Danh mục</h1>
                    <div className="header-actions">
                        <button className="btn btn-secondary">Quay lại Dashboard</button>
                        {/* Đổi chữ */}
                        <button className="btn btn-primary" onClick={() => handleOpenModal("add")}>
                            Thêm Danh mục
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="table-wrapper">
                    {/* Đổi class table */}
                    <table className="category-table">
                        <thead>
                            <tr>
                                {/* Đổi cột */}
                                <th>ID</th>
                                <th>Tên danh mục</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Map qua state 'categories' */}
                            {categories.map((category) => (
                                <tr key={category.id}>
                                    <td>{category.id}</td>
                                    <td>{category.name}</td>
                                    {/* Xóa cột giá, kho... */}
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn btn-edit" onClick={() => handleOpenModal("edit", category)}>
                                                Sửa
                                            </button>
                                            <button className="btn btn-delete" onClick={() => handleOpenModal("delete", category)}>
                                                Xóa
                                            </button>
                                        </div>
                                    </td>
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
                                {/* Đổi tiêu đề modal */}
                                {modalMode === "add" && "Thêm Danh mục"}
                                {modalMode === "edit" && "Sửa Danh mục"}
                                {modalMode === "delete" && "Xóa Danh mục"}
                            </h2>
                            <button className="modal-close" onClick={handleCloseModal}>×</button>
                        </div>

                        <div className="modal-body">
                            {modalMode === "delete" ? (
                                <p className="delete-message">
                                    {/* Đổi text */}
                                    Bạn có chắc chắn muốn xóa danh mục <strong>{selectedCategory?.name}</strong>?
                                </p>
                            ) : (
                                // Form đơn giản hóa
                                <form className="category-form">
                                    <div className="form-group">
                                        <label>Tên danh mục</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên danh mục"
                                        />
                                    </div>
                                    {/* Xóa tất cả các .form-group khác */}
                                </form>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={handleCloseModal}>
                                Hủy
                            </button>
                            <button
                                className={`btn ${modalMode === "delete" ? "btn-delete" : "btn-primary"}`}
                                onClick={handleSubmit}
                            >
                                {/* Đổi chữ */}
                                {modalMode === "delete" ? "Xóa" : "Lưu"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminCategoriesPage;