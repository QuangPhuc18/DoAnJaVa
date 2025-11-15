// import { memo, useEffect, useState } from "react";
// import { useLocation } from "react-router-dom";
// import Breadcrumb from "../theme/breadcrumb";
// import "./style.scss";
// import { categories } from "../theme/header";
// import { ROUTERS } from "utils/router";
// import { ProductCard } from "component";

// const ProductsPage = () => {
//   const location = useLocation();
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const sorts = [
//     "Giá thấp đến cao",
//     "Giá cao đến thấp",
//     "Mới đến cũ",
//     "Cũ đến mới",
//     "Bán chạy nhất",
//     "Đang giảm giá",
//   ];

//   // Lấy category từ query string
//   const queryParams = new URLSearchParams(location.search);
//   const selectedCategory = queryParams.get("category");

//   useEffect(() => {
//     const fetchProducts = async () => {
//       try {
//         setLoading(true);

//         // ✅ Thay API_URL/products bằng endpoint thật của bạn
//         const res = await fetch("http://localhost:8080/api/products");
//         if (!res.ok) throw new Error("Không thể lấy sản phẩm");
//         const data = await res.json();

//         // Lọc theo category nếu có
//         const filtered = selectedCategory
//           ? data.filter(
//               (p) =>
//                 p.category?.name.toLowerCase() ===
//                 decodeURIComponent(selectedCategory).toLowerCase()
//             )
//           : data;

//         setProducts(filtered);
//       } catch (err) {
//         console.error("Lỗi khi fetch sản phẩm:", err);
//         setProducts([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProducts();
//   }, [selectedCategory]); // ✅ Dependency để khi category thay đổi, fetch lại

//   if (loading) return <p>Đang tải sản phẩm...</p>;

//   return (
//     <>
//       <Breadcrumb name="Danh sách sản phẩm" />
//       <div className="container">
//         <div className="row">
//           {/* Sidebar */}
//           <div className="col-lg-3 col-md-12 col-xs-12">
//             <div className="sidebar">
//               <div className="sidebar_item">
//                 <h2>Tìm kiếm</h2>
//                 <input type="text" />
//               </div>

//               <div className="sidebar_item">
//                 <h2>Mức giá</h2>
//                 <div className="price_range_wrap">
//                   <div>
//                     <p>Từ:</p>
//                     <input type="number" min={0} />
//                   </div>
//                   <div>
//                     <p>Đến:</p>
//                     <input type="number" min={0} />
//                   </div>
//                 </div>
//               </div>

//               <div className="sidebar_item">
//                 <h2>Sắp xếp</h2>
//                 <div className="tags">
//                   {sorts.map((item, key) => (
//                     <div className="tag" key={key}>
//                       {item}
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               <div className="sidebar_item">
//                 <h2>Thể loại khác</h2>
//                 <ul>
//                   {categories.map((name, key) => (
//                     <li key={key}>
//                       <a
//                         href={`${ROUTERS.USER.PRODUCTS}?category=${encodeURIComponent(
//                           name
//                         )}`}
//                       >
//                         {name}
//                       </a>
//                     </li>
//                   ))}
//                 </ul>
//               </div>
//             </div>
//           </div>

//           {/* Product list */}
//           <div className="col-lg-9 col-md-12 col-xs-12">
//             <div className="row">
//               {products.length > 0 ? (
//                 products.map((item) => (
//                   <div
//                     className="col-lg-4 col-md-4 col-sm-6 col-xs-12"
//                     key={item.id}
//                   >
//                     <ProductCard
//                       id={item.id}
//                       name={item.nameProduct}
//                       img={item.imageUrl}
//                       price={item.priceProduct}
//                     />
//                   </div>
//                 ))
//               ) : (
//                 <p>Không có sản phẩm nào thuộc danh mục này.</p>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default memo(ProductsPage);
import { memo, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Breadcrumb from "../theme/breadcrumb";
import "./style.scss";
import { categories } from "../theme/header";
import { ROUTERS } from "utils/router";
import { ProductCard } from "component";

const ProductsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");

  const sorts = [
    "Giá thấp đến cao",
    "Giá cao đến thấp",
    "Mới đến cũ",
    "Cũ đến mới",
    "Bán chạy nhất",
    "Đang giảm giá",
  ];

  // Lấy query từ URL
  const queryParams = new URLSearchParams(location.search);
  const selectedCategory = queryParams.get("category");
  const searchQuery = queryParams.get("search") || "";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:8080/api/products");
        if (!res.ok) throw new Error("Không thể lấy sản phẩm");
        const data = await res.json();

        let filtered = data;

        // Lọc theo category
        if (selectedCategory) {
          filtered = filtered.filter(
            (p) =>
              p.category?.name.toLowerCase() ===
              decodeURIComponent(selectedCategory).toLowerCase()
          );
        }

        // Lọc theo search query
        if (searchQuery) {
          filtered = filtered.filter((p) =>
            p.nameProduct.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }

        setProducts(filtered);
      } catch (err) {
        console.error("Lỗi khi fetch sản phẩm:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory, searchQuery]);

  // Handle tìm kiếm trong sidebar
  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    // Navigate tới chính page với query search
    navigate(`${ROUTERS.USER.PRODUCTS}?search=${encodeURIComponent(searchInput.trim())}`);
  };

  if (loading) return <p>Đang tải sản phẩm...</p>;

  return (
    <>
      <Breadcrumb name="Danh sách sản phẩm" />
      <div className="container">
        <div className="row">
          {/* Sidebar */}
          <div className="col-lg-3 col-md-12 col-xs-12">
            <div className="sidebar">
              <div className="sidebar_item">
                <h2>Tìm kiếm</h2>
                <form onSubmit={handleSearch}>
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Nhập tên sản phẩm..."
                  />
                  <button type="submit">Tìm kiếm</button>
                </form>
              </div>

              <div className="sidebar_item">
                <h2>Mức giá</h2>
                <div className="price_range_wrap">
                  <div>
                    <p>Từ:</p>
                    <input type="number" min={0} />
                  </div>
                  <div>
                    <p>Đến:</p>
                    <input type="number" min={0} />
                  </div>
                </div>
              </div>

              <div className="sidebar_item">
                <h2>Sắp xếp</h2>
                <div className="tags">
                  {sorts.map((item, key) => (
                    <div className="tag" key={key}>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="sidebar_item">
                <h2>Thể loại khác</h2>
                <ul>
                  {categories.map((name, key) => (
                    <li key={key}>
                      <a
                        href={`${ROUTERS.USER.PRODUCTS}?category=${encodeURIComponent(
                          name
                        )}`}
                      >
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Product list */}
          <div className="col-lg-9 col-md-12 col-xs-12">
            <div className="row">
              {products.length > 0 ? (
                products.map((item) => (
                  <div
                    className="col-lg-4 col-md-4 col-sm-6 col-xs-12"
                    key={item.id}
                  >
                    <ProductCard
                      id={item.id}
                      name={item.nameProduct}
                      img={item.imageUrl}
                      price={item.priceProduct}
                    />
                  </div>
                ))
              ) : (
                <p>Không có sản phẩm nào phù hợp.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default memo(ProductsPage);
