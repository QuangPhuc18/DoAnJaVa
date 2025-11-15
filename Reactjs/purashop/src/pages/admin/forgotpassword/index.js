import React, { useState } from 'react';
import './style.scss';
import imgforgot from 'assets/admin/signinmini.png';
import { useNavigate } from 'react-router-dom';
import { ROUTERS } from 'utils/router';
import axios from 'axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const res = await axios.post('http://localhost:8080/api/auth/forgot-password', {
        email,
      });
      setMessage(res.data);
    } catch (err) {
      console.error('❌ Forgot password error:', err);
      if (err.response && err.response.data) {
        setError(err.response.data);
      } else {
        setError('Đã xảy ra lỗi, vui lòng thử lại sau.');
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-left">
          <h1>Quên mật khẩu</h1>
          <p>Nhập email để nhận mật khẩu mới</p>

          <form onSubmit={handleForgotPassword}>
            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {error && <p className="error-text">{error}</p>}
            {message && <p className="success-text">{message}</p>}

            <button type="submit" className="login-btn">Gửi mật khẩu mới</button>
          </form>

          <p className="create-account">
            Quay lại đăng nhập?{' '}
            <span onClick={() => navigate(ROUTERS.ADMIN.LOGIN)}>Đăng nhập</span>
          </p>
        </div>

        <div className="login-right">
          <img src={imgforgot} alt="Forgot Password Illustration" />
          <h4>Nhận mật khẩu mới qua email</h4>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
