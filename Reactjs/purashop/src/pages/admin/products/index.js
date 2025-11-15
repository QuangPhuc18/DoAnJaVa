import React, { useEffect, useState } from "react";
import axios from "axios";
import "./style.scss";

// Cấu hình axios - Dùng full URL
const API_URL = "http://localhost:8080";
axios.defaults.baseURL = API_URL;
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Interceptor để debug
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

const AdminProductPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add", "edit", "delete"
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    brand: "",
    price: "",
    stock: "",
    categoryId: "",
    categoryName: "",
    imageUrl: ""
  });

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/categories");
      setCategories(Array.isArray(res.data) ? res.data : res.data.content || []);
    } catch (err) {
      console.error("Lỗi khi tải categories:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/products");
      const list = Array.isArray(res.data) ? res.data : res.data.content || [];
      setProducts(
        list.map(p => ({
          id: p.id,
          name: p.nameProduct,
          price: p.priceProduct,
          stock: p.quantity,
          category: p.category?.name || "Khác",
        }))
      );
    } catch (err) {
      console.error(err);
      setError("Không thể tải sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const handleOpenModal = async (mode, product = null) => {
    setModalMode(mode);
    setSelectedProduct(product);
    
    if (mode === "edit" && product) {
      try {
        console.log("🔄 Đang tải chi tiết sản phẩm ID:", product.id);
        // Dùng full URL để tránh lỗi
        const res = await axios.get(`http://localhost:8080/api/products/${product.id}`);
        const productDetail = res.data;
        console.log("✅ Chi tiết sản phẩm:", productDetail);
        setFormData({
          name: productDetail.nameProduct || "",
          description: productDetail.descriptionProduct || "",
          brand: productDetail.brand || "",
          price: productDetail.priceProduct || "",
          stock: productDetail.quantity || "",
          categoryId: productDetail.category?.id || "",
          categoryName: productDetail.category?.name || "",
          imageUrl: productDetail.imageUrl || ""
        });
      } catch (err) {
        console.error("❌ Lỗi khi tải chi tiết sản phẩm:", err);
        setFormData({
          name: product.name,
          description: "",
          brand: "",
          price: product.price,
          stock: product.stock,
          categoryId: "",
          categoryName: product.category,
          imageUrl: ""
        });
      }
    } else if (mode === "add") {
      setFormData({
        name: "",
        description: "",
        brand: "",
        price: "",
        stock: "",
        categoryId: "",
        categoryName: "",
        imageUrl: ""
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
    setFormData({
      name: "",
      description: "",
      brand: "",
      price: "",
      stock: "",
      categoryId: "",
      categoryName: "",
      imageUrl: ""
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    try {
      if (modalMode === "delete") {
        console.log("🗑️ Đang xóa sản phẩm ID:", selectedProduct.id);
        await axios.delete(`http://localhost:8080/api/products/${selectedProduct.id}`);
        alert("Xóa sản phẩm thành công!");
        await fetchProducts();
        handleCloseModal();
      } else if (modalMode === "add") {
        const productData = {
          nameProduct: formData.name,
          descriptionProduct: formData.description,
          brand: formData.brand,
          priceProduct: parseFloat(formData.price),
          quantity: parseInt(formData.stock),
          imageUrl: formData.imageUrl,
          category: {
            id: parseInt(formData.categoryId)
          }
        };
        
        console.log("➕ Đang thêm sản phẩm:", productData);
        await axios.post("http://localhost:8080/api/products", productData);
        alert("Thêm sản phẩm thành công!");
        await fetchProducts();
        handleCloseModal();
      } else if (modalMode === "edit") {
        const productData = {
          id: selectedProduct.id,
          nameProduct: formData.name,
          descriptionProduct: formData.description,
          brand: formData.brand,
          priceProduct: parseFloat(formData.price),
          quantity: parseInt(formData.stock),
          imageUrl: formData.imageUrl,
          category: {
            id: parseInt(formData.categoryId)
          }
        };
        
        console.log("✏️ Đang cập nhật sản phẩm:", productData);
        await axios.put(`http://localhost:8080/api/products/${selectedProduct.id}`, productData);
        alert("Cập nhật sản phẩm thành công!");
        await fetchProducts();
        handleCloseModal();
      }
    } catch (err) {
      console.error("❌ Lỗi:", err);
      if (err.response) {
        console.error("📛 Chi tiết lỗi:", err.response.data);
        alert(`Lỗi: ${err.response.data.message || JSON.stringify(err.response.data)}`);
      } else if (err.request) {
        console.error("📛 Không nhận được response từ server");
        alert("Lỗi: Không thể kết nối đến server. Vui lòng kiểm tra:\n1. Backend có đang chạy không?\n2. URL có đúng không? (http://localhost:8080)\n3. CORS đã được cấu hình chưa?");
      } else {
        console.error("📛 Lỗi:", err.message);
        alert(`Lỗi: ${err.message}`);
      }
    }
  };

  if (loading) return <div className="loading">Đang tải...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="admin-product-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">Quản lý Sản phẩm</h1>
          <div className="header-actions">
            <button className="btn btn-secondary">Quay lại Dashboard</button>
            <button className="btn btn-primary" onClick={() => handleOpenModal("add")}>
              Thêm Sản phẩm
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table className="product-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên sản phẩm</th>
                <th>Giá</th>
                <th>Kho</th>
                <th>Category</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{formatPrice(product.price)}</td>
                  <td>
                    <span className="stock-badge">{product.stock}</span>
                  </td>
                  <td>{product.category}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn btn-edit" onClick={() => handleOpenModal("edit", product)}>
                        Sửa
                      </button>
                      <button className="btn btn-delete" onClick={() => handleOpenModal("delete", product)}>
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
                {modalMode === "add" && "Thêm Sản phẩm"}
                {modalMode === "edit" && "Sửa Sản phẩm"}
                {modalMode === "delete" && "Xóa Sản phẩm"}
              </h2>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>

            <div className="modal-body">
              {modalMode === "delete" ? (
                <p className="delete-message">
                  Bạn có chắc chắn muốn xóa sản phẩm <strong>{selectedProduct?.name}</strong>?
                </p>
              ) : (
                <form className="product-form">
                  <div className="form-group">
                    <label>Tên sản phẩm</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Nhập tên sản phẩm"
                    />
                  </div>

                  <div className="form-group">
                    <label>Mô tả</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Nhập mô tả sản phẩm"
                      rows="3"
                    />
                  </div>

                  <div className="form-group">
                    <label>Thương hiệu</label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      placeholder="Nhập thương hiệu"
                    />
                  </div>

                  <div className="form-group">
                    <label>Giá</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="Nhập giá sản phẩm"
                    />
                  </div>

                  <div className="form-group">
                    <label>Số lượng kho</label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      placeholder="Nhập số lượng"
                    />
                  </div>

                  <div className="form-group">
                    <label>Category</label>
                    <select
                      name="categoryId"
                      value={formData.categoryId}
                      onChange={handleInputChange}
                    >
                      <option value="">Chọn category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>URL hình ảnh</label>
                    <input
                      type="text"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleInputChange}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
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
                {modalMode === "delete" ? "Xóa" : "Tạo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductPage;