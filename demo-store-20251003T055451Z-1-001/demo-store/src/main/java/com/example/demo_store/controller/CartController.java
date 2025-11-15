package com.example.demo_store.controller;

import com.example.demo_store.dto.AddToCartRequest;
import com.example.demo_store.dto.CartDTO;
import com.example.demo_store.dto.CartItemDTO;
import com.example.demo_store.entity.Cart;
import com.example.demo_store.entity.User;
import com.example.demo_store.repository.UserRepository;
import com.example.demo_store.service.CartService;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:3000")
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    public CartController(CartService cartService, UserRepository userRepository) {
        this.cartService = cartService;
        this.userRepository = userRepository;
    }

    // Lấy giỏ hàng hiện tại (nếu đăng nhập)
@GetMapping
public ResponseEntity<CartDTO> getCart(@AuthenticationPrincipal UserDetails userDetails) {
    User user = userRepository.findByUsername(userDetails.getUsername()).orElseThrow();
    Cart cart = cartService.getCartByUser(user);

    // 🧩 Map CartItem -> CartItemDTO
    List<CartItemDTO> itemDTOs = cart.getItems().stream()
            .map(item -> new CartItemDTO(
                    item.getId(),
                    item.getProduct().getId(),
                    item.getProduct().getNameProduct(),
                    item.getQuantity(),
                    item.getProduct().getPriceProduct(),
                     item.getProduct().getImageUrl() 
            ))
            .toList();

    // 🧮 Tính tổng giá
    double total = itemDTOs.stream()
            .mapToDouble(i -> i.getPricePerItem() * i.getQuantity())
            .sum();

    // 🧱 Trả về DTO
    CartDTO dto = new CartDTO(cart.getId(), itemDTOs, total,user.getUsername(), cart.getCreatedAt());
    return ResponseEntity.ok(dto);
}

    // Thêm sản phẩm vào giỏ
@PostMapping
public ResponseEntity<Cart> addToCart(
        @AuthenticationPrincipal UserDetails userDetails,
        @RequestBody AddToCartRequest request) {

    if (userDetails == null) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }

    User user = userRepository.findByUsername(userDetails.getUsername())
                              .orElseThrow(() -> new RuntimeException("User không tồn tại"));

    return ResponseEntity.ok(
        cartService.addItemToCart(user, request.getProductId(), request.getQuantity())
    );
}

    // Xóa sản phẩm khỏi giỏ
    @DeleteMapping("/remove/{cartItemId}")
    public ResponseEntity<Void> removeItem(@PathVariable Long cartItemId) {
        cartService.removeItemFromCart(cartItemId);
        return ResponseEntity.noContent().build();
    }

    // Xóa toàn bộ giỏ hàng
    @DeleteMapping("/clear")
    public ResponseEntity<Void> clearCart(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByUsername(userDetails.getUsername()).orElseThrow();
        cartService.clearCart(user);
        return ResponseEntity.noContent().build();
    }
}
