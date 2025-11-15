package com.example.demo_store.controller;

import com.example.demo_store.dto.ChangePasswordRequest;
import com.example.demo_store.dto.ForgotPasswordRequest;
import com.example.demo_store.dto.LoginRequest;
import com.example.demo_store.dto.UserRegisterRequest;
import com.example.demo_store.service.AuthService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            Map<String, Object> response = authService.login(
                    request.getEmail(),
                    request.getPassword()
            );
            return ResponseEntity.ok()
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + response.get("token"))
                    .body(response);
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid username or password");
        }
    }
    @PostMapping("/change-password")
public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequest request) {
    try {
        authService.changePassword(request);
        return ResponseEntity.ok("Đổi mật khẩu thành công");
    } catch (RuntimeException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }
}
@PostMapping("/forgot-password")
public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
    try {
        authService.forgotPassword(request);
        return ResponseEntity.ok("Mật khẩu tạm thời đã được gửi vào email (hoặc reset thành công)");
    } catch (RuntimeException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
    }
}
@PostMapping("/signup")
public ResponseEntity<?> signup(@RequestBody UserRegisterRequest request) {
    try {
        // Tạo user mới
        authService.register(request);

        // Tự động login sau khi đăng ký
        Map<String, Object> response = authService.login(request.getEmail(), request.getPassword());

        // Trả về thông tin user + token
        return ResponseEntity.ok()
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + response.get("token"))
                .body(response);

    } catch (RuntimeException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }
}


    
}
