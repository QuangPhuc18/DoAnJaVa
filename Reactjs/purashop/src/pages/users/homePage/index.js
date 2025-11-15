// import { memo } from 'react';
// import Carousel from 'react-multi-carousel';
// import "react-multi-carousel/lib/styles.css";
// import Cate from "assets/users/images/categories/Giay_Samba_JP.avif";
// import Cate2 from "assets/users/images/categories/Giay_Samba.avif";
// import Cate3 from "assets/users/images/categories/Giay_DJa_Bong.avif";
// import Cate4 from "assets/users/images/categories/Giay_Taekwondo.avif";
// import Cate5 from "assets/users/images/categories/giay-gazelle-lo-pro.avif";
// import banner1Img from "assets/users/images/banner/mau-banner.jpg";
// import banner2Img from "assets/users/images/banner/mau-banner2.jpg";


// import './style.scss';
// import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';
// import { AiOutlineEye, AiOutlineShoppingCart } from 'react-icons/ai';
// import { Link } from 'react-router-dom';
// import { formater } from 'utils/fomater';
// import {ProductCard} from 'component';
// import { featProducts } from 'utils/common';

// const HomePage = () => {
//   const responsive = {
//     superLargeDesktop: { breakpoint: { max: 4000, min: 3000 }, items: 5 },
//     desktop: { breakpoint: { max: 3000, min: 1024 }, items: 4 },
//     tablet: { breakpoint: { max: 1024, min: 464 }, items: 2 },
//     mobile: { breakpoint: { max: 464, min: 0 }, items: 1 }
//   };

//   const sliderItem = [
//     { bgImg: Cate, name: 'Giày Samba' },
//     { bgImg: Cate2, name: 'Giày Samba 2' },
//     { bgImg: Cate3, name: 'Giày Superstar' },
//     { bgImg: Cate4, name: 'Giày Adizero' },
//     { bgImg: Cate5, name: 'Giày Gazelle' },
//   ];
//   const renderFeaturedProducts = (data) => {
//     const tablist = [

//     ];
//     const tabPanels = []; 
   
//     Object.keys(data).forEach((key, index) => {
    
//       tablist.push(<Tab key={index}>{data[key].title}</Tab>);
//       const tabPanel = [];
//       data[key].products.map((item, j) => {
//         tabPanel.push(
//           <div className='col-lg-3 col-md-4 col-sm-6 col-xs-12' key={j}>
//             <ProductCard name={item.name} img={item.img} price={item.price}/>
//           </div>
//         )
//       }) 
//       tabPanels.push(tabPanel);
//     });
   
//     return (<Tabs>

//       <TabList>{tablist}</TabList>
//       {
//         tabPanels.map((item,key)=>(
//            <TabPanel key={key}>
//             <div className='row'>
//             {item }   
//             </div>
//       </TabPanel>
//         ))
//       }
//     </Tabs>
//     );
//   };
//   return (
//     <>
//       {/* Categories Begin */}
//       <div className="container container_categories_slider">
//         <Carousel responsive={responsive} className="categories_slider">
//           {sliderItem.map((item, key) => (
//             <div
//               key={key}
//               className="categories_slider_item"
//               style={{ backgroundImage: `url(${item.bgImg})` }}
//             >
//               <p>{item.name}</p>
//             </div>
//           ))}
//         </Carousel>
//       </div>
//       {/* Categories End */}
//       {/* Fetured Begin */}
//       <div className='Container'>
//         <div className='Fetured'>
//           <div className='Section-title'>
//             <h2>Sản Phẩm nổi bật</h2>

//           </div>
//           {renderFeaturedProducts(featProducts)}
//         </div>
//       </div>
//       {/* Fetured End */}

//       {/* Banner Begin*/}
//           <div className='container'>
//             <div className='banner'>
//               <div className='banner_pic'>
//                 <img src={banner1Img} alt="banner"/>
//               </div>
//               <div className='banner_pic'>
//                 <img src={banner2Img} alt="banner"/>
//               </div>
//             </div>
//           </div>
//       {/* Banner End */}

//     </>
//   );
// };

// export default memo(HomePage);


import React, { memo, useEffect, useState } from 'react';
import Carousel from 'react-multi-carousel';
import "react-multi-carousel/lib/styles.css";
import axios from 'axios';
import { ProductCard } from 'component';
import './style.scss';

// 🖼 Import ảnh categories + banner
import Cate from "assets/users/images/categories/Giay_Samba_JP.avif";
import Cate2 from "assets/users/images/categories/Giay_Samba.avif";
import Cate3 from "assets/users/images/categories/Giay_DJa_Bong.avif";
import Cate4 from "assets/users/images/categories/Giay_Taekwondo.avif";
import Cate5 from "assets/users/images/categories/giay-gazelle-lo-pro.avif";
import banner1Img from "assets/users/images/banner/mau-banner.jpg";
import banner2Img from "assets/users/images/banner/mau-banner2.jpg";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const responsive = {
    superLargeDesktop: { breakpoint: { max: 4000, min: 3000 }, items: 5 },
    desktop: { breakpoint: { max: 3000, min: 1024 }, items: 4 },
    tablet: { breakpoint: { max: 1024, min: 464 }, items: 2 },
    mobile: { breakpoint: { max: 464, min: 0 }, items: 1 },
  };

  const sliderItem = [
    { bgImg: Cate, name: 'Giày Samba' },
    { bgImg: Cate2, name: 'Giày Samba 2' },
    { bgImg: Cate3, name: 'Giày Superstar' },
    { bgImg: Cate4, name: 'Giày Adizero' },
    { bgImg: Cate5, name: 'Giày Gazelle' },
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get("http://localhost:8080/api/products");
        console.log("📦 Dữ liệu từ API:", res.data);

        const list = Array.isArray(res.data) ? res.data : res.data.content || [];

        const cleanList = list.map(p => ({
          id: p.id || null,
          nameProduct: p.name || p.nameProduct || "Unknown",
          descriptionProduct: p.description || p.descriptionProduct || null,
          priceProduct: p.price || p.priceProduct || null,
          brand: p.brand || null,
          quantity: p.stock || p.quantity || 0,
          imageUrl: p.imageUrl
            ? p.imageUrl.startsWith("http")
              ? p.imageUrl
              : `http://localhost:8080/images/${p.imageUrl}`
            : "https://via.placeholder.com/300x300?text=No+Image", // fallback ảnh
          orderIds: p.orderIds || [],
          category: p.category
            ? {
                id: p.category.id,
                name: p.category.name,
                productIds: p.category.productIds || [],
              }
            : null,
          links: p.links || [],
        }));

        setProducts(cleanList);
        console.log("✅ Danh sách sản phẩm sau xử lý:", cleanList);
      } catch (err) {
        console.error("❌ Lỗi khi lấy sản phẩm:", err);
        setError("Không thể tải sản phẩm. Vui lòng thử lại!");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <div className="loading-text">Đang tải sản phẩm...</div>;
  if (error) return <div className="error-text">{error}</div>;

  return (
    <>
      {/* 🎯 Categories Begin */}
      <div className="container container_categories_slider">
        <Carousel responsive={responsive} className="categories_slider">
          {sliderItem.map((item, index) => (
            <div
              key={index}
              className="categories_slider_item"
              style={{ backgroundImage: `url(${item.bgImg})` }}
            >
              <p>{item.name}</p>
            </div>
          ))}
        </Carousel>
      </div>
      {/* 🎯 Categories End */}

      {/* 🏆 Featured Products Begin */}
      <div className="container">
        <div className="featured-section">
          <div className="section-title">
            <h2>Sản phẩm nổi bật</h2>
          </div>

          <div className="row">
            {products.length === 0 ? (
              <p>Không có sản phẩm nào.</p>
            ) : (
              products.map(item => (
                <div
                  className="col-lg-3 col-md-4 col-sm-6 col-xs-12"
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
            )}
          </div>
        </div>
      </div>
      {/* 🏆 Featured Products End */}

      {/* 🖼 Banner Begin */}
      <div className="container">
        <div className="banner">
          <div className="banner_pic">
            <img src={banner1Img} alt="banner1" />
          </div>
          <div className="banner_pic">
            <img src={banner2Img} alt="banner2" />
          </div>
        </div>
      </div>
      {/* 🖼 Banner End */}
    </>
  );
};

export default memo(HomePage);
