// import { memo, useEffect, useState } from 'react';
// import { AiOutlineDownCircle, AiOutlineMenu, AiOutlinePhone, AiOutlineShoppingCart, AiOutlineUpCircle } from "react-icons/ai";
// import { BiUser } from "react-icons/bi";
// import { CiLinkedin, CiMail } from "react-icons/ci";
// import { FaInstagram, FaRegUserCircle } from "react-icons/fa";
// import { MdEmail } from "react-icons/md";
// import { RiFacebookBoxLine } from 'react-icons/ri';
// import { Link, useLocation, useNavigate } from 'react-router-dom';
// // ✅ SỬA 1: Sửa lỗi chính tả 'fomater' thành 'formatter'
// import { formater } from 'utils/fomater';
// import { ROUTERS } from 'utils/router';
// import './style.scss';
// import { IoIosLogOut } from "react-icons/io";
// export const categories = ["Nam", "Nữ", "Trẻ em"];

// const Header = () => {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const [isShowMenu, setShowMenu] = useState(false);
//   const [isHome, setIsHome] = useState(location.pathname.length <= 1);
//   const [isShowCategories, setShowCategories] = useState(isHome);
//   const [user, setUser] = useState(null);

//   // ✅ SỬA 2: Cập nhật 'path' cho menu con và 'path' cho 'Sản Phẩm'
//   const [menus, setMenus] = useState([
//     { name: "Trang chủ", path: ROUTERS.USER.HOME },
//     { name: "Cửa hàng", path: ROUTERS.USER.PRODUCTS },
//     {
//       name: "Sản Phẩm",
//       path: ROUTERS.USER.PRODUCTS, // Trỏ đến trang Cửa hàng chung
//       isShowSubMenu: false,
//       child: [
//         // Trỏ đến Cửa hàng với query parameter 'category'
//         { name: "Nam", path: `${ROUTERS.USER.PRODUCTS}?category=Nam` },
//         { name: "Nữ", path: `${ROUTERS.USER.PRODUCTS}?category=Nữ` },
//         { name: "Trẻ em", path: `${ROUTERS.USER.PRODUCTS}?category=Trẻ em` },
//       ],
//     },
//     { name: "Bài Viết", path: "" },
//     { name: "Liên Hệ", path: "" },
//   ]);

//   useEffect(() => {
//     const isHome = location.pathname.length <= 1;
//     setIsHome(isHome);
//     setShowCategories(isHome);
//   }, [location]);

//   // ✅ Khi load header, kiểm tra user trong localStorage
//   useEffect(() => {
//     const storedUser = localStorage.getItem("user-info");
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//   }, []);

//   // ✅ Đăng xuất
//   const handleLogout = () => {
//     localStorage.removeItem("jwt-token");
//     localStorage.removeItem("user-info");
//     setUser(null);
//     navigate(ROUTERS.ADMIN.LOGIN);
//   };

//   return (
//     <>
//       <div
//         className={`menu_overlay ${isShowMenu ? "active" : ""}`}
//         onClick={() => setShowMenu(false)}
//       />
//       <div className={`menu_wrapper ${isShowMenu ? "show" : ""}`}>
//         <div className="header_logo">
//           <h1>Shop</h1>
//         </div>
//         <div className="menu_cart">
//           <ul>
//             <li>
//               <Link to="">
//                 <AiOutlineShoppingCart />
//                 <span>1</span>
//               </Link>
//             </li>
//           </ul>
//           <div className="header_cart_price">
//             Giỏ hàng:<span>{formater(100000)}</span>
//           </div>
//         </div>

//         {/* === Phần đăng nhập trên mobile menu === */}
//         <div className="menu_widget">
//           <div className="heder_top_right_auth">
//             {user ? (
//               <>
//                 <span>Xin chào, {user.username}</span>
//                 <span
//                   onClick={handleLogout}
//                   style={{ color: "red", marginLeft: "10px", cursor: "pointer" }}
//                 >
//                   Đăng xuất
//                 </span>
//               </>
//             ) : (
//               <Link to="" onClick={() => navigate(ROUTERS.ADMIN.LOGIN)}>
//                 <BiUser /> Đăng nhập
//               </Link>
//             )}
//           </div>
//         </div>

//         {/* === Menu chính trên mobile === */}
//         <div className="menu_nav">
//           <ul>
//             {menus.map((menu, menuKey) => (
//               <li key={menuKey}>
//                 <Link
//                   to={menu.path}
//                   onClick={() => {
//                     const newMenus = [...menus];
//                     newMenus[menuKey].isShowSubMenu = !newMenus[menuKey].isShowSubMenu;
//                     setMenus(newMenus);
//                   }}
//                 >
//                   {menu.name}
//                   {menu.child &&
//                     (menu.isShowSubMenu ? (
//                       <AiOutlineDownCircle />
//                     ) : (
//                       <AiOutlineUpCircle />
//                     ))}
//                 </Link>

//                 {menu.child && (
//                   <ul
//                     className={`header_menu_dropdown ${
//                       menu.isShowSubMenu ? "show_submenu" : ""
//                     }`}
//                   >
//                     {menu.child.map((childItem, childKey) => (
//                       <li key={`${menuKey}-${childKey}`}>
//                         <Link to={childItem.path}>{childItem.name}</Link>
//                       </li>
//                     ))}
//                   </ul>
//                 )}
//               </li>
//             ))}
//           </ul>
//         </div>

//         <div className="header_top_right_social">
//           <Link to={""}><RiFacebookBoxLine /></Link>
//           <Link to={""}><FaInstagram /></Link>
//           <Link to={""}><CiLinkedin /></Link>
//         </div>
//         <div className="menu_contact">
//           <ul>
//             <li>
//               <MdEmail /> shop@gmail.com
//             </li>
//             <li>Miễn Phí đơn từ {formater(20000)}</li>
//           </ul>
//         </div>
//       </div>

//       {/* === Header top === */}
//       <div className="header_top">
//         <div className="container">
//           <div className="row">
//             <div className="col-6 header_top_left">
//               <ul>
//                 <li>
//                   <CiMail /> hello@gmail.com
//                 </li>
//                 <li>Miễn phí ship hóa đơn từ {formater(200000)}</li>
//               </ul>
//             </div>
//             <div className="col-6 header_top_right">
//               <ul>
//                 <li>
//                   <Link to={""}><RiFacebookBoxLine /></Link>
//                 </li>
//                 <li>
//                   <Link to={""}><FaInstagram /></Link>
//                 </li>
//                 <li>
//                   <Link to={""}><CiLinkedin /></Link>
//                 </li>

//                 {/* === Đăng nhập / Xin chào === */}
//                 <li>
//                   <Link to="">
//                     <FaRegUserCircle />
//                   </Link>
//                   {user ? (
//                     <>
//                       <span>Xin chào, {user.username}</span>
//                       <span
//                         onClick={handleLogout}
//                         style={{ marginLeft: "10px", cursor: "pointer"}}
//                       >
//                       <IoIosLogOut />
//                       </span>
//                     </>
//                   ) : (
//                     <span onClick={() => navigate(ROUTERS.ADMIN.LOGIN)}>Đăng nhập</span>
//                   )}
//                 </li>
//               </ul>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* === Header main === */}
//       <div className="container">
//         <div className="row">
//           <div className="col-lg-3">
//             <div className="header_logo">
//               <h1>SHOP GIÀY</h1>
//             </div>
//           </div>
//           <div className="col-lg-6">
//             <nav className="header_menu">
//               <ul>
//                 {menus?.map((menu, menuKey) => (
//                   <li key={menuKey} className={menuKey === 0 ? "active" : ""}>
//                     <Link to={menu?.path}>{menu?.name}</Link>
//                     {menu.child && (
//                       <ul className="header_menu_dropdown">
//                         {menu.child.map((childItem, childKey) => (
//                           <li key={`${menuKey}-${childKey}`}>
//                             <Link to={childItem.path}>{childItem.name}</Link>
//                           </li>
//                         ))}
//                       </ul>
//                     )}
//                   </li>
//                 ))}
//               </ul>
//             </nav>
//           </div>

//           <div className="col-lg-3">
//             <div className="header_cart">
//               <div className="header_cart_price">
//                 <span>{formater(1000123)}</span>
//               </div>
//               <ul>
//                 <li>
//                   <Link to={ROUTERS.USER.SHOPPING_CART}>
//                     <AiOutlineShoppingCart />
//                     <span>5</span>
//                   </Link>
//                 </li>
//               </ul>
//             </div>
//             <div className="open">
//               <AiOutlineMenu onClick={() => setShowMenu(true)} />
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* === Hero section (Phần này vốn đã đúng) === */}
//       <div className="container">
//         <div className="row hero_categories_container">
//           <div className="col-lg-3 col-md-12 col-sm-12 col-xs-12 hero_categories">
//             <div
//               className="hero_categories_all"
//               onClick={() => setShowCategories(!isShowCategories)}
//             >
//               <AiOutlineMenu />
//               Danh sách sản phẩm
//             </div>
//             <ul className={isShowCategories ? "" : "hidden"}>
//               {categories.map((category, key) => (
//                 <li key={key}>
//                   <Link to={`${ROUTERS.USER.PRODUCTS}?category=${encodeURIComponent(category)}`}>
//                     {category}
//                   </Link>
//                 </li>
//               ))}
//             </ul>
//           </div>
//           <div className="col-lg-9 col-sm-12 col-xs-12 col-md-12 hero_search_container">
//             <div className="hero_search">
//               <div className="hero_search_form">
//                 <form>
//                   <input type="text" placeholder="Bạn đang muốn tìm gì ?" />
//                   <button type="submit">Tìm kiếm</button>
//                 </form>
//               </div>
//               <div className="hero_search_phone">
//                 <div className="hero_search_phone_icon">
//                   <AiOutlinePhone />
//                 </div>
//                 <div className="hero_search_text">
//                   <p>012.345.678</p>
//                   <span>Hỗ trợ 24/7</span>
//                 </div>
//               </div>
//             </div>
//             {isHome && (
//               <div className="hero_item">
//                 <div className="hero_item_text">
//                   <span>Phong cách thời trang mới</span>
//                   <h2>
//                     Giày đẹp
//                     <br />
//                     Mua ngay
//                   </h2>
//                   <p>Miễn Phí giao hàng tận nơi</p>
//                   <Link to="" className="primary-btn">
//                     Mua ngay
//                   </Link>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default memo(Header);
import { memo, useEffect, useState } from 'react';
import { AiOutlineDownCircle, AiOutlineMenu, AiOutlinePhone, AiOutlineShoppingCart, AiOutlineUpCircle } from "react-icons/ai";
import { BiUser } from "react-icons/bi";
import { CiLinkedin, CiMail } from "react-icons/ci";
import { FaInstagram, FaRegUserCircle } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { RiFacebookBoxLine } from 'react-icons/ri';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { formater } from 'utils/fomater';
import { ROUTERS } from 'utils/router';
import './style.scss';
import { IoIosLogOut } from "react-icons/io";

export const categories = ["Nam", "Nữ", "Trẻ em"];

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isShowMenu, setShowMenu] = useState(false);
  const [isHome, setIsHome] = useState(location.pathname.length <= 1);
  const [isShowCategories, setShowCategories] = useState(isHome);
  const [user, setUser] = useState(null);
  const [searchInput, setSearchInput] = useState(""); // <-- Thêm state tìm kiếm

  const [menus, setMenus] = useState([
    { name: "Trang chủ", path: ROUTERS.USER.HOME },
    { name: "Cửa hàng", path: ROUTERS.USER.PRODUCTS },
    {
      name: "Sản Phẩm",
      path: ROUTERS.USER.PRODUCTS,
      isShowSubMenu: false,
      child: [
        { name: "Nam", path: `${ROUTERS.USER.PRODUCTS}?category=Nam` },
        { name: "Nữ", path: `${ROUTERS.USER.PRODUCTS}?category=Nữ` },
        { name: "Trẻ em", path: `${ROUTERS.USER.PRODUCTS}?category=Trẻ em` },
      ],
    },
    { name: "Bài Viết", path: "" },
    { name: "Liên Hệ", path: "" },
  ]);

  useEffect(() => {
    const isHome = location.pathname.length <= 1;
    setIsHome(isHome);
    setShowCategories(isHome);
  }, [location]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user-info");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("jwt-token");
    localStorage.removeItem("user-info");
    setUser(null);
    navigate(ROUTERS.ADMIN.LOGIN);
  };

  // ✅ Thêm handle search
  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    navigate(`${ROUTERS.USER.PRODUCTS}?search=${encodeURIComponent(searchInput.trim())}`);
    setSearchInput(""); // Optional: xóa input sau khi search
  };

  return (
    <>
      <div className={`menu_overlay ${isShowMenu ? "active" : ""}`} onClick={() => setShowMenu(false)} />
      <div className={`menu_wrapper ${isShowMenu ? "show" : ""}`}>
        <div className="header_logo"><h1>Shop</h1></div>
        <div className="menu_cart">
          <ul>
            <li>
              <Link to="">
                <AiOutlineShoppingCart />
                <span>1</span>
              </Link>
            </li>
          </ul>
          <div className="header_cart_price">
            Giỏ hàng:<span>{formater(100000)}</span>
          </div>
        </div>

        <div className="menu_widget">
          <div className="heder_top_right_auth">
            {user ? (
              <>
                <span>Xin chào, {user.username}</span>
                <span onClick={handleLogout} style={{ color: "red", marginLeft: "10px", cursor: "pointer" }}>Đăng xuất</span>
              </>
            ) : (
              <Link to="" onClick={() => navigate(ROUTERS.ADMIN.LOGIN)}><BiUser /> Đăng nhập</Link>
            )}
          </div>
        </div>

        <div className="menu_nav">
          <ul>
            {menus.map((menu, menuKey) => (
              <li key={menuKey}>
                <Link
                  to={menu.path}
                  onClick={() => {
                    const newMenus = [...menus];
                    newMenus[menuKey].isShowSubMenu = !newMenus[menuKey].isShowSubMenu;
                    setMenus(newMenus);
                  }}
                >
                  {menu.name}
                  {menu.child &&
                    (menu.isShowSubMenu ? <AiOutlineDownCircle /> : <AiOutlineUpCircle />)
                  }
                </Link>
                {menu.child && (
                  <ul className={`header_menu_dropdown ${menu.isShowSubMenu ? "show_submenu" : ""}`}>
                    {menu.child.map((childItem, childKey) => (
                      <li key={`${menuKey}-${childKey}`}>
                        <Link to={childItem.path}>{childItem.name}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="header_top_right_social">
          <Link to={""}><RiFacebookBoxLine /></Link>
          <Link to={""}><FaInstagram /></Link>
          <Link to={""}><CiLinkedin /></Link>
        </div>
        <div className="menu_contact">
          <ul>
            <li><MdEmail /> shop@gmail.com</li>
            <li>Miễn Phí đơn từ {formater(20000)}</li>
          </ul>
        </div>
      </div>

      <div className="header_top">
        <div className="container">
          <div className="row">
            <div className="col-6 header_top_left">
              <ul>
                <li><CiMail /> hello@gmail.com</li>
                <li>Miễn phí ship hóa đơn từ {formater(200000)}</li>
              </ul>
            </div>
            <div className="col-6 header_top_right">
              <ul>
                <li><Link to={""}><RiFacebookBoxLine /></Link></li>
                <li><Link to={""}><FaInstagram /></Link></li>
                <li><Link to={""}><CiLinkedin /></Link></li>
                <li>
                  <Link to=""><FaRegUserCircle /></Link>
                  {user ? (
                    <>
                      <span>Xin chào, {user.username}</span>
                      <span onClick={handleLogout} style={{ marginLeft: "10px", cursor: "pointer"}}><IoIosLogOut /></span>
                    </>
                  ) : (
                    <span onClick={() => navigate(ROUTERS.ADMIN.LOGIN)}>Đăng nhập</span>
                  )}
                 
                </li> 
                <span style={{marginLeft:"10px", cursor:'pointer'}}onClick={() => navigate(ROUTERS.ADMIN.CHANGE_PASSWORD)}>Đổi mật khẩu</span>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row">
          <div className="col-lg-3">
            <div className="header_logo"><h1>SHOP GIÀY</h1></div>
          </div>
          <div className="col-lg-6">
            <nav className="header_menu">
              <ul>
                {menus?.map((menu, menuKey) => (
                  <li key={menuKey} className={menuKey === 0 ? "active" : ""}>
                    <Link to={menu?.path}>{menu?.name}</Link>
                    {menu.child && (
                      <ul className="header_menu_dropdown">
                        {menu.child.map((childItem, childKey) => (
                          <li key={`${menuKey}-${childKey}`}>
                            <Link to={childItem.path}>{childItem.name}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="col-lg-3">
            <div className="header_cart">
              <div className="header_cart_price"></div>
              <ul>
                <li>
                  <Link to={ROUTERS.USER.SHOPPING_CART}>
                    <AiOutlineShoppingCart />
                    <span>5</span>
                  </Link>
                </li>
              </ul>
            </div>
            <div className="open"><AiOutlineMenu onClick={() => setShowMenu(true)} /></div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row hero_categories_container">
          <div className="col-lg-3 col-md-12 col-sm-12 col-xs-12 hero_categories">
            <div className="hero_categories_all" onClick={() => setShowCategories(!isShowCategories)}>
              <AiOutlineMenu /> Danh sách sản phẩm
            </div>
            <ul className={isShowCategories ? "" : "hidden"}>
              {categories.map((category, key) => (
                <li key={key}>
                  <Link to={`${ROUTERS.USER.PRODUCTS}?category=${encodeURIComponent(category)}`}>
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-lg-9 col-sm-12 col-xs-12 col-md-12 hero_search_container">
            <div className="hero_search">
              <div className="hero_search_form">
                {/* ✅ Chỉnh sửa form tìm kiếm */}
                <form onSubmit={handleSearch}>
                  <input
                    type="text"
                    placeholder="Bạn đang muốn tìm gì ?"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                  />
                  <button type="submit">Tìm kiếm</button>
                </form>
              </div>
              <div className="hero_search_phone">
                <div className="hero_search_phone_icon"><AiOutlinePhone /></div>
                <div className="hero_search_text">
                  <p>012.345.678</p>
                  <span>Hỗ trợ 24/7</span>
                </div>
              </div>
            </div>
            {isHome && (
              <div className="hero_item">
                <div className="hero_item_text">
                  <span>Phong cách thời trang mới</span>
                  <h2>Giày đẹp<br/>Mua ngay</h2>
                  <p>Miễn Phí giao hàng tận nơi</p>
                  <Link to="" className="primary-btn">Mua ngay</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default memo(Header);
