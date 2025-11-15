// import React, { memo, useState } from 'react';
// import './style.scss';
// import { FaEye } from "react-icons/fa";
// import { IoEyeOffSharp } from "react-icons/io5";
// import imglogin from "assets/admin/signinmini.png";
// import { useNavigate } from 'react-router-dom';
// import { ROUTERS } from 'utils/router';

// const Register = () => {
//   const [firstname, setFirstname] = useState('');
//   const [lastname, setLastname] = useState('');
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const navigate= useNavigate()

//   const handleRegister = (e) => {
//     e.preventDefault();
//     // Xử lý đăng ký
//     console.log({ firstname, lastname, email, password });
//   };

//   return (
//     <div className="login-container">
//       <div className="login-box">
//         <div className="login-left">
//           <h1>Xin chào</h1>
//           <p>Tạo tài khoản</p>

//           <form onSubmit={handleRegister}>
//             <input
//               type="text"
//               placeholder="Họ"
//               value={lastname}
//               onChange={(e) => setLastname(e.target.value)}
//               required
//             />
//             <input
//               type="text"
//               placeholder="Tên"
//               value={firstname}
//               onChange={(e) => setFirstname(e.target.value)}
//               required
//             />
//             <input
//               type="email"
//               placeholder="abc@gmail.com"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//             <div className="password-wrapper">
//               <input
//                 type={showPassword ? "text" : "password"}
//                 placeholder="Mật khẩu"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 required
//               />
//               <span
//                 className="toggle-password"
//                 onClick={() => setShowPassword(!showPassword)}
//               >
//                 {showPassword ? <FaEye /> : <IoEyeOffSharp />}
//               </span>
//             </div>
//             <button type="submit" className="login-btn">Đăng ký</button>
//           </form>

//           <p className="create-account">
//             Đã có tài khoản? <span>Đăng nhập</span>
//           </p>
//         </div>

//         <div className="login-right">
//           <img src={imglogin} alt="Register Illustration" />
//           <h4>Tham gia cùng chúng tôi ngay hôm nay!</h4>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default memo(Register);
import React, { memo, useState } from 'react';
import './style.scss';
import { FaEye } from "react-icons/fa";
import { IoEyeOffSharp } from "react-icons/io5";
import imglogin from "assets/admin/signinmini.png";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ROUTERS } from 'utils/router';

const Register = () => {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      // Ghép họ tên thành username
      const username = `${lastname} ${firstname}`.trim();

      // Gửi request đến backend
      const res = await axios.post('http://localhost:8080/api/users/register', {
        username,
        email,
        password,
      });

      console.log("Đăng ký thành công:", res.data);
      alert("Đăng ký thành công! Hãy đăng nhập ngay.");
      navigate(ROUTERS.USER.LOGIN); // điều hướng sang trang đăng nhập
    } catch (error) {
      console.error("Lỗi khi đăng ký:", error);
      alert("Đăng ký thất bại! Vui lòng thử lại.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-left">
          <h1>Xin chào</h1>
          <p>Tạo tài khoản</p>

          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Họ"
              value={lastname}
              onChange={(e) => setLastname(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Tên"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="abc@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEye /> : <IoEyeOffSharp />}
              </span>
            </div>
            <button type="submit" className="login-btn">Đăng ký</button>
          </form>

          <p className="create-account">
            Đã có tài khoản? <span onClick={() => navigate(ROUTERS.ADMIN.LOGIN)}>Đăng nhập</span>
          </p>
        </div>

        <div className="login-right">
          <img src={imglogin} alt="Register Illustration" />
          <h4>Tham gia cùng chúng tôi ngay hôm nay!</h4>
        </div>
      </div>
    </div>
  );
};

export default memo(Register);
