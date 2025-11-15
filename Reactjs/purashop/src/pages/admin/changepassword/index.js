import React, { useState } from 'react';
import './style.scss';
import { FaEye } from "react-icons/fa";
import { IoEyeOffSharp } from "react-icons/io5";
import imglogin from "assets/admin/signinmini.png";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ROUTERS } from 'utils/router';

const API_URL = "http://localhost:8080/api/auth/change-password";

const ChangePassword = () => {
  const [email, setEmail] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await axios.post(API_URL, {
        email,
        oldPassword,
        newPassword
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("jwt-token")}`
        }
      });
      setSuccess("Đổi mật khẩu thành công!");
      setEmail('');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setError(err.response.data);
      } else {
        setError("Đã xảy ra lỗi, vui lòng thử lại!");
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-left">
          <h1>Đổi mật khẩu</h1>
          <p>Nhập thông tin để đổi mật khẩu của bạn</p>

          <form onSubmit={handleChangePassword}>
            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="password-wrapper">
              <input
                type={showOld ? "text" : "password"}
                placeholder="Mật khẩu cũ"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
              />
              <span className="toggle-password" onClick={() => setShowOld(!showOld)}>
                {showOld ? <FaEye /> : <IoEyeOffSharp />}
              </span>
            </div>

            <div className="password-wrapper">
              <input
                type={showNew ? "text" : "password"}
                placeholder="Mật khẩu mới"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <span className="toggle-password" onClick={() => setShowNew(!showNew)}>
                {showNew ? <FaEye /> : <IoEyeOffSharp />}
              </span>
            </div>

            {error && <p className="error-text">{error}</p>}
            {success && <p className="success-text">{success}</p>}

            <button type="submit" className="login-btn">Đổi mật khẩu</button>
          </form>

          <p className="create-account">
            Quay lại{" "}
            <span onClick={() => navigate(ROUTERS.ADMIN.LOGIN)}>Đăng nhập</span>
          </p>
        </div>

        <div className="login-right">
          <img src={imglogin} alt="Change Password Illustration" />
          <h4>Giữ an toàn tài khoản của bạn</h4>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
