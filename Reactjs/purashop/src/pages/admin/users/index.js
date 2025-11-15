import React, { useEffect, useState } from "react";
import axios from "axios";
import "./style.scss"; // Import file style riêng của trang Users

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

// Component con để hiển thị Role
const RoleBadge = ({ role }) => {
    let roleClass = "";
    let roleText = "";

    switch (role) {
        case "ADMIN":
            roleClass = "role-admin";
            roleText = "Quản trị viên";
            break;
        case "USER":
            roleClass = "role-user";
            roleText = "Người dùng";
            break;
        default:
            roleClass = "role-default";
            roleText = role || "Chưa rõ";
    }

    return <span className={`role-badge ${roleClass}`}>{roleText}</span>;
};


const AdminUserPage = () => {
    // === THAY ĐỔI: State cho Users ===
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("add"); // "add", "edit", "delete"
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
        username: "",
        fullName: "",
        email: "",
        password: "", // Chỉ dùng khi "add"
        role: "USER" // Mặc định là USER
    });

    // Giả định có 2 vai trò
    const ROLES = ["USER", "ADMIN"];

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await axios.get("/api/users"); // <-- API endpoint cho users
            const list = Array.isArray(res.data) ? res.data : res.data.content || [];
            // === THAY ĐỔI: Map dữ liệu user ===
            setUsers(
                list.map(u => ({
                    id: u.id,
                    username: u.username,
                    fullName: u.fullName || "Chưa có tên",
                    email: u.email,
                    role: u.role || "USER",
                }))
            );
        } catch (err) {
            console.error(err);
            setError("Không thể tải danh sách người dùng");
        } finally {
            setLoading(false);
        }
    };

    // === THAY ĐỔI: Hàm mở Modal cho Users ===
    const handleOpenModal = async (mode, user = null) => {
        setModalMode(mode);
        setSelectedUser(user);

        if (mode === "edit" && user) {
            // Khi sửa, không load mật khẩu
            setFormData({
                username: user.username || "",
                fullName: user.fullName || "",
                email: user.email || "",
                password: "", // Để trống, không bắt buộc sửa
                role: user.role || "USER"
            });
        } else if (mode === "add") {
            // Reset form cho "add"
            setFormData({
                username: "",
                fullName: "",
                email: "",
                password: "", // Bắt buộc nhập
                role: "USER"
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedUser(null);
        setFormData({
            username: "",
            fullName: "",
            email: "",
            password: "",
            role: "USER"
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // === THAY ĐỔI: Hàm Submit (CRUD Users) ===
    const handleSubmit = async () => {
        try {
            if (modalMode === "delete") {
                console.log("🗑️ Đang xóa người dùng ID:", selectedUser.id);
                await axios.delete(`/api/users/${selectedUser.id}`);
                alert("Xóa người dùng thành công!");
            } else if (modalMode === "add") {
                if (!formData.password) {
                    alert("Vui lòng nhập mật khẩu!");
                    return;
                }
                const userData = {
                    username: formData.username,
                    fullName: formData.fullName,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role
                };
                console.log("➕ Đang thêm người dùng:", userData);
                await axios.post("/api/users/register", userData); // Giả sử đây là endpoint
                alert("Thêm người dùng thành công!");
            } else if (modalMode === "edit") {
                const userData = {
                    id: selectedUser.id,
                    username: formData.username,
                    fullName: formData.fullName,
                    email: formData.email,
                    role: formData.role
                    // Không gửi mật khẩu nếu không thay đổi
                };
                // Nếu admin nhập mật khẩu mới thì mới gửi
                if (formData.password) {
                    userData.password = formData.password;
                }
                console.log("✏️ Đang cập nhật người dùng:", userData);
                await axios.put(`/api/users/${selectedUser.id}`, userData);
                alert("Cập nhật người dùng thành công!");
            }

            await fetchUsers();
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

    if (loading) return <div className="loading">Đang tải...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        // === THAY ĐỔI: Class CSS chính ===
        <div className="admin-user-page">
            <div className="container">
                {/* Header */}
                <div className="page-header">
                    <h1 className="page-title">Quản lý Người dùng</h1>
                    <div className="header-actions">
                        <button className="btn btn-secondary">Quay lại Dashboard</button>
                        <button className="btn btn-primary" onClick={() => handleOpenModal("add")}>
                            Thêm Người dùng
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="table-wrapper">
                    {/* === THAY ĐỔI: Class table === */}
                    <table className="user-table">
                        <thead>
                            {/* === THAY ĐỔI: Cột table === */}
                            <tr>
                                <th>ID</th>
                                <th>Tên đầy đủ</th>
                                <th>Email</th>
                                <th>Tài khoản</th>
                                <th>Vai trò</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.fullName}</td>
                                    <td>{user.email}</td>
                                    <td>{user.username}</td>
                                    <td>
                                        <RoleBadge role={user.role} />
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn btn-edit" onClick={() => handleOpenModal("edit", user)}>
                                                Sửa
                                            </button>
                                            <button className="btn btn-delete" onClick={() => handleOpenModal("delete", user)}>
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
                                {modalMode === "add" && "Thêm Người dùng"}
                                {modalMode === "edit" && "Sửa Người dùng"}
                                {modalMode === "delete" && "Xóa Người dùng"}
                            </h2>
                            <button className="modal-close" onClick={handleCloseModal}>×</button>
                        </div>

                        <div className="modal-body">
                            {modalMode === "delete" ? (
                                <p className="delete-message">
                                    Bạn có chắc chắn muốn xóa người dùng <strong>{selectedUser?.username}</strong>?
                                </p>
                            ) : (
                                // === THAY ĐỔI: Form cho User ===
                                <form className="user-form">
                                    <div className="form-group">
                                        <label>Tên tài khoản</label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên tài khoản"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Tên đầy đủ</label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên đầy đủ"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            placeholder="Nhập email"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Mật khẩu</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            placeholder={modalMode === 'edit' ? "Để trống nếu không đổi" : "Nhập mật khẩu"}
                                        />
                                    </div>
                                    <div className="form-group">
                                        _         <label>Vai trò</label>
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleInputChange}
                                        >
                                            {ROLES.map(role => (
                                                <option key={role} value={role}>
                                                    {role}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </form>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={handleCloseModal}>
                                Hủy
                            </button>
                            _       <button
                                className={`btn ${modalMode === "delete" ? "btn-delete" : "btn-primary"}`}
                                onClick={handleSubmit}
                            >
                                {modalMode === "delete" ? "Xóa" : "Lưu"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUserPage;