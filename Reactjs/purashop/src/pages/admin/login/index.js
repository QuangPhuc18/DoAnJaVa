import React, { useState } from 'react';
import './style.scss';
import { FaEye } from "react-icons/fa";
import { IoEyeOffSharp } from "react-icons/io5";
import imglogin from "assets/admin/signinmini.png";
import { ROUTERS } from 'utils/router';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = "http://localhost:8080/api/auth/login";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

 const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post("http://localhost:8080/api/auth/login", {
        email,
        password,
      });

      // ✅ Lưu token và thông tin user
      localStorage.setItem("jwt-token", response.data.token);
      localStorage.setItem(
        "user-info",
        JSON.stringify({
          username: response.data.username,
          email: response.data.email,
          role: response.data.role,
        })
      );

      // ✅ Chuyển hướng sang trang chủ
      navigate(ROUTERS.USER.HOME);
    } catch (err) {
      console.error("❌ Login error:", err);
      if (err.response && err.response.status === 401) {
        setError("Email hoặc mật khẩu không đúng!");
      } else {
        setError("Đã xảy ra lỗi, vui lòng thử lại sau!");
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-left">
          <h1>Xin chào</h1>
          <p>Đăng nhập hoặc tạo tài khoản mới</p>

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FaEye /> : <IoEyeOffSharp />}
              </span>
            </div>

            {error && <p className="error-text">{error}</p>}

            <button type="submit" className="login-btn">Đăng nhập</button>
          </form>

          <p className="forgot-password" onClick={() => navigate(ROUTERS.ADMIN.FORGOT_PASSWORD)}>Quên mật khẩu?</p>
          <p className="create-account">
            Chưa có tài khoản?{" "}
            <span onClick={() => navigate(ROUTERS.ADMIN.SIGNUP)}>Tạo tài khoản</span>
          </p>
        </div>

        <div className="login-right">
          <img src={imglogin} alt="Login Illustration" />
          <h4>Mua sắm tại shop</h4>
        </div>
      </div>
    </div>
  );
};

export default Login;
