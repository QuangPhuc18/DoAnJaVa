// import { memo } from 'react';
// import Breadcrumb from '../theme/breadcrumb';
// import "./style.scss";
// import cat1Img from "assets/users/images/categories/cat1.avif";
// import cat2Img from "assets/users/images/categories/cat2.avif";
// import cat3Img from "assets/users/images/categories/cat3.avif";
// import Cate2 from "assets/users/images/categories/Giay_Samba.avif";
// import { AiOutlineCopy, AiOutlineEye, AiOutlineFacebook, AiOutlineInstagram, AiOutlineLinkedin } from 'react-icons/ai';
// import { formater } from 'utils/fomater';
// import { ProductCard,Quantity } from 'component';
// import { featProducts } from 'utils/common';


// const ProductDetailPage = () => {
//     const imgs = [cat1Img, cat2Img, cat3Img];
//     return (<>
//         <Breadcrumb name="Chi tiết sản phẩm" />
//         <div className='container'>
//             <div className='row'>
//                 <div className='col-lg-6 col-md-12 col-sm-12 col-xs-12 product_detail_pic'>
//                     <img src={Cate2} alt='product-pic' />
//                     <div className='main'>
//                         {
//                             imgs.map((item, key) => (
//                                 <img src={item} alt='product-pic' key={key} />

//                             ))
//                         }
//                     </div>
//                 </div>
//                 <div className='col-lg-6 col-md-12 col-sm-12 col-xs-12 product_default_text'>
//                     <h2>Giày samba </h2>
//                         <div className='seen_icon'>
//                             <AiOutlineEye/>
//                             {`10  (lượt đã xem)` }
//                         </div>
//                    <h3>{formater(2390000)}</h3>
//                    <p>Trải nghiệm phong cách cổ điển vượt thời gian 
//                     với Adidas Samba OG, biểu tượng thể thao đã làm nên tên tuổi từ những năm 1950.</p>
//                     <Quantity/>
//                     <ul>
//                         <li>
//                             <b>Tình trạng:</b><span>Còn hàng</span>
//                         </li>
//                         <li>
//                             <b>Số lượng:</b><span>20</span>
//                         </li>
//                         <li>
//                             <b>Chia sẻ:</b>{""}<span>
//                                 <AiOutlineFacebook/>
//                                 <AiOutlineLinkedin/>
//                                 <AiOutlineInstagram/>
//                                 <AiOutlineCopy/>
//                             </span>
//                         </li>
//                     </ul>
//                 </div>
//             </div>
//             <div className='section_title'>
//                 <h2>Sản phẩm tương tự</h2>
//             </div>
//             <div className='row'>
//                 {
//                     featProducts.all.products.map((item,key)=>(
//                          <div key={key} className='col-lg-3 col-md-6 col-sm-6 col-xs-12'>
//                     <ProductCard img={item.img} name={item.name} price={item.price}/>
//                 </div>
//                     ))
//                 }
               

//             </div>
//         </div>
//     </>
//     );
// }
// export default memo(ProductDetailPage);  




import { memo, useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import Breadcrumb from '../theme/breadcrumb';
import { AiOutlineCopy, AiOutlineEye, AiOutlineFacebook, AiOutlineInstagram, AiOutlineLinkedin, AiOutlineShoppingCart } from 'react-icons/ai';
import { formater } from 'utils/fomater';
import { ProductCard, Quantity } from 'component';
import axios from 'axios';
import './style.scss';
import { useNavigate } from "react-router-dom";
const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/products/${id}`);
        setProduct(res.data);

        if (res.data.category?.id) {
          const catId = res.data.category.id;
          const resSimilar = await axios.get(`http://localhost:8080/api/products?categoryId=${catId}`);
          const filtered = resSimilar.data.filter(p => p.id !== res.data.id);
          setSimilarProducts(filtered);
        }

      } catch (err) {
        console.error("Lỗi khi lấy chi tiết sản phẩm:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <div className="loading-text">Đang tải sản phẩm...</div>;
  if (!product) return <div className="error-text">Không tìm thấy sản phẩm</div>;

  const mainImage = product.imageUrl;
  const subImages = product.subImages || [];

const addToCart = async () => {
  const token = localStorage.getItem("jwt-token");
  if (!token) {
    alert("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
    navigate("/login");
    return;
  }

  try {
    await axios.post(
      "http://localhost:8080/api/cart",
      { productId: product.id, quantity: qty },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    alert(`${product.nameProduct} đã được thêm vào giỏ hàng!`);
    navigate("/cart");
  } catch (error) {
    if (error.response?.status === 401) {
      alert("Bạn chưa đăng nhập hoặc token hết hạn!");
      navigate("/login");
    } else if (error.response?.status === 403) {
      alert("Bạn không có quyền thêm vào giỏ hàng!");
    } else {
      alert("Không thể thêm sản phẩm vào giỏ hàng.");
    }
  }
};
  return (
    <>
      <Breadcrumb name={product.nameProduct} />
      <div className='container'>
        <div className='row'>
          <div className='col-lg-6 col-md-12 col-sm-12 col-xs-12 product_detail_pic'>
            <img src={mainImage} alt={product.nameProduct} />
            <div className='main'>
              {subImages.map((img, index) => (
                <img src={img} alt={`${product.nameProduct}-${index}`} key={index} />
              ))}
            </div>
          </div>

          <div className='col-lg-6 col-md-12 col-sm-12 col-xs-12 product_default_text'>
            <h2>{product.nameProduct}</h2>
            <div className='seen_icon'>
              <AiOutlineEye />
              {` ${product.viewCount || 0} lượt đã xem`}
            </div>
            <h3>{formater(product.priceProduct)}</h3>
            <p>{product.descriptionProduct}</p>

            <Quantity  value={qty} onChange={setQty}  onClick={addToCart}/>

            {/* <button className="add-cart-btn" onClick={addToCart}>
               Thêm vào giỏ hàng
            </button> */}

            <ul>
              <li>
                <b>Tình trạng:</b> <span>{product.stock > 0 ? "Còn hàng" : "Hết hàng"}</span>
              </li>
              <li>
                <b>Số lượng:</b> <span>{product.stock}</span>
              </li>
              <li>
                <b>Chia sẻ:</b>
                <span>
                  <AiOutlineFacebook />
                  <AiOutlineLinkedin />
                  <AiOutlineInstagram />
                  <AiOutlineCopy />
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className='section_title'>
          <h2>Sản phẩm tương tự</h2>
        </div>
        <div className='row'>
          {similarProducts.length === 0 ? (
            <p>Không có sản phẩm tương tự</p>
          ) : (
            similarProducts.map((item) => (
              <div key={item.id} className='col-lg-3 col-md-6 col-sm-6 col-xs-12'>
                <ProductCard
                  id={item.id}
                  img={item.imageUrl}
                  name={item.nameProduct}
                  price={item.priceProduct}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default memo(ProductDetailPage);
