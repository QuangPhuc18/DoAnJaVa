import React, { useState, useEffect, useRef, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTERS } from 'utils/router';
import './searchAutocomplete.scss';

const SearchAutocomplete = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef(null);

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Tìm kiếm gợi ý khi user nhập
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.trim().length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch('http://localhost:8080/api/products');
        const products = await response.json();

        // Lọc sản phẩm phù hợp
        const filtered = products
          .filter(
            (product) =>
              product.nameProduct?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              product.descriptionProduct?.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 8); // Giới hạn 8 gợi ý

        setSuggestions(filtered);
        setShowSuggestions(filtered.length > 0);
      } catch (error) {
        console.error('Lỗi khi lấy gợi ý:', error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => {
      fetchSuggestions();
    }, 300); // Debounce 300ms

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Xử lý submit form
  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`${ROUTERS.USER.PRODUCTS}?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Xử lý click vào gợi ý
  const handleSuggestionClick = (product) => {
    setSearchQuery('');
    setShowSuggestions(false);
    navigate(`${ROUTERS.USER.PRODUCTS}/${product.id}`);
  };

  // Format giá
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  return (
    <div className="search-autocomplete" ref={searchRef}>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Bạn đang muốn tìm gì ?"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
        />
        <button type="submit">Tìm kiếm</button>
      </form>

      {/* Dropdown gợi ý */}
      {showSuggestions && (
        <div className="suggestions-dropdown">
          {loading ? (
            <div className="suggestion-item loading">
              <span>Đang tìm kiếm...</span>
            </div>
          ) : (
            <>
              {suggestions.map((product) => (
                <div
                  key={product.id}
                  className="suggestion-item"
                  onClick={() => handleSuggestionClick(product)}
                >
                  <img
                    src={product.imgProduct || '/placeholder.png'}
                    alt={product.nameProduct}
                    onError={(e) => {
                      e.target.src = '/placeholder.png';
                    }}
                  />
                  <div className="suggestion-info">
                    <h4>{product.nameProduct}</h4>
                    <p className="price">{formatPrice(product.priceProduct)}</p>
                  </div>
                </div>
              ))}
              
              {/* Xem tất cả kết quả */}
              <div
                className="suggestion-item view-all"
                onClick={handleSubmit}
              >
                <span>Xem tất cả kết quả cho "{searchQuery}"</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchAutocomplete(memo);