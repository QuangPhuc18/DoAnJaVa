package com.example.demo_store.service.impl;

import com.example.demo_store.dto.UserDTO;
import com.example.demo_store.entity.Role;
import com.example.demo_store.entity.User;
import com.example.demo_store.mapper.UserMapper;
import com.example.demo_store.repository.UserRepository;
import com.example.demo_store.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository, UserMapper userMapper, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserDTO register(UserDTO dto, String rawPassword) {
        // 1️⃣ Mã hóa mật khẩu
        String encodedPassword = passwordEncoder.encode(rawPassword);

        // 2️⃣ Tạo user entity
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setPassword(encodedPassword);

        // 3️⃣ Gán role mặc định nếu chưa có
        if (dto.getRole() == null) {
            user.setRole(Role.ROLE_USER); // Role mặc định là USER
        } else {
            user.setRole(dto.getRole());
        }

        // 4️⃣ Lưu user vào DB
        User savedUser = userRepository.save(user);

        // 5️⃣ Trả về DTO
        return userMapper.toDTO(savedUser);
    }

    @Override
    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public UserDTO updateUser(Long id, UserDTO dto) {
        User user = userRepository.findById(id).orElseThrow();
        user.setEmail(dto.getEmail());
        user.setRole(dto.getRole());
        return userMapper.toDTO(userRepository.save(user));
    }

    @Override
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    @Override
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id).orElseThrow();
        return userMapper.toDTO(user);
    }
}
