package com.example.demo_store.service;

import com.example.demo_store.dto.ChangePasswordRequest;
import com.example.demo_store.dto.ForgotPasswordRequest;
import com.example.demo_store.dto.UserRegisterRequest;

import java.util.Map;

public interface AuthService {

    // Đăng nhập
    Map<String, Object> login(String email, String password);

    // Đổi mật khẩu
    void changePassword(ChangePasswordRequest request);

    // Quên mật khẩu
    void forgotPassword(ForgotPasswordRequest request);

    void register(UserRegisterRequest request); 
}
