// package com.example.demo_store.controller;

// import com.example.demo_store.entity.Order;
// import com.example.demo_store.entity.OrderItem;
// import com.example.demo_store.entity.Product;
// import com.example.demo_store.repository.OrderRepository;
// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.*;
// import com.example.demo_store.repository.ProductRepository;

// import javax.crypto.Mac;
// import javax.crypto.spec.SecretKeySpec;
// import java.net.URLEncoder;
// import java.nio.charset.StandardCharsets;
// import java.text.SimpleDateFormat;
// import java.util.*;

// @RestController
// @RequestMapping("/api/payment")
// @CrossOrigin(origins = "http://localhost:3000")
// public class PaymentController {

//     private final OrderRepository orderRepository;
//     private final ProductRepository productRepository;

//     @Value("${vnpay.tmnCode}")
//     private String tmnCode;

//     @Value("${vnpay.hashSecret}")
//     private String hashSecret;

//     @Value("${vnpay.returnUrl}")
//     private String returnUrl;

//     private final boolean DEBUG = true;

//     public PaymentController(OrderRepository orderRepository, ProductRepository productRepository) {
//         this.orderRepository = orderRepository;
//          this.productRepository = productRepository;
//     }

//     @PostMapping("/vnpay/create")
//     public ResponseEntity<?> createPayment(@RequestBody Order orderRequest) {
//         try {
//             // 1️⃣ Lưu order tạm
//             Order order = new Order();
//             order.setCustomerName(orderRequest.getCustomerName());
//             order.setShippingAddress(orderRequest.getShippingAddress());
//             order.setPaymentMethod("vnpay");
//             order.setOrderStatus("Pending");
//             List<OrderItem> items = new ArrayList<>();
//             if (orderRequest.getItems() != null) {
//                 for (OrderItem itemRequest : orderRequest.getItems()) {
//                     Product product = productRepository.findById(itemRequest.getProduct().getId())
//                             .orElseThrow(() -> new RuntimeException("Product not found"));

//                     OrderItem orderItem = new OrderItem();
//                     orderItem.setProduct(product);
//                     orderItem.setQuantity(itemRequest.getQuantity());
//                     orderItem.setPrice(product.getPriceProduct()); // Lưu giá thời điểm mua
//                     orderItem.setOrder(order);

//                     items.add(orderItem);
//                 }
//             }

//             order.setItems(items);

//             orderRepository.save(order);

//             // 2️⃣ Xác định số tiền hợp lệ
//             double totalAmount = (orderRequest.getTotalAmount() >= 5000
//                     && orderRequest.getTotalAmount() < 1_000_000_000)
//                             ? orderRequest.getTotalAmount()
//                             : 10000.0;
//             long amount = Math.round(totalAmount * 100); // VNPay nhân 100

//             // 3️⃣ Tạo tham số VNPay
//             Map<String, String> vnp_Params = new HashMap<>();
//             vnp_Params.put("vnp_Version", "2.1.0");
//             vnp_Params.put("vnp_Command", "pay");
//             vnp_Params.put("vnp_TmnCode", tmnCode);
//             vnp_Params.put("vnp_Amount", String.valueOf(amount));
//             vnp_Params.put("vnp_CurrCode", "VND");
//             vnp_Params.put("vnp_TxnRef", String.valueOf(order.getId()));
//             vnp_Params.put("vnp_OrderInfo", "Thanh toan don hang #" + order.getId());
//             vnp_Params.put("vnp_OrderType", "other");
//             vnp_Params.put("vnp_Locale", "vn");
//             vnp_Params.put("vnp_ReturnUrl", returnUrl);
//             vnp_Params.put("vnp_IpAddr", "127.0.0.1");

//             // Ngày tạo & hết hạn
//             SimpleDateFormat sdf = new SimpleDateFormat("yyyyMMddHHmmss");
//             Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"));
//             String vnp_CreateDate = sdf.format(cal.getTime());
//             cal.add(Calendar.MINUTE, 15);
//             String vnp_ExpireDate = sdf.format(cal.getTime());
//             vnp_Params.put("vnp_CreateDate", vnp_CreateDate);
//             vnp_Params.put("vnp_ExpireDate", vnp_ExpireDate);

//             // 4️⃣ Sắp xếp key và tạo hashData + query
//             List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
//             Collections.sort(fieldNames);

//             StringBuilder hashData = new StringBuilder();
//             StringBuilder query = new StringBuilder();

//             for (int i = 0; i < fieldNames.size(); i++) {
//                 String key = fieldNames.get(i);
//                 String value = vnp_Params.get(key);
//                 if (value == null || value.isEmpty())
//                     continue;

//                 // hashData — encode theo ASCII
//                 hashData.append(URLEncoder.encode(key, StandardCharsets.US_ASCII.toString()));
//                 hashData.append('=');
//                 hashData.append(URLEncoder.encode(value, StandardCharsets.US_ASCII.toString()));

//                 // query — encode UTF-8
//                 if (query.length() > 0)
//                     query.append('&');
//                 query.append(URLEncoder.encode(key, StandardCharsets.UTF_8.toString()));
//                 query.append('=');
//                 query.append(URLEncoder.encode(value, StandardCharsets.UTF_8.toString()));

//                 if (i < fieldNames.size() - 1)
//                     hashData.append('&');
//             }

//             // 5️⃣ Sinh secure hash
//             String vnp_SecureHash = hmacSHA512(hashSecret, hashData.toString());
//             query.append("&vnp_SecureHash=").append(vnp_SecureHash);

//             // 6️⃣ URL thanh toán hoàn chỉnh
//             String paymentUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?" + query;

//             // 7️⃣ Debug
//             if (DEBUG) {
//                 System.out.println("=== VNPay DEBUG ===");
//                 System.out.println("hashData: " + hashData);
//                 System.out.println("vnp_SecureHash: " + vnp_SecureHash);
//                 System.out.println("paymentUrl: " + paymentUrl);
//             }

//             Map<String, Object> resp = new HashMap<>();
//             resp.put("paymentUrl", paymentUrl);
//             resp.put("orderId", order.getId());
//             if (DEBUG) {
//                 resp.put("debug.hashData", hashData.toString());
//                 resp.put("debug.vnp_SecureHash", vnp_SecureHash);
//             }

//             return ResponseEntity.ok(resp);

//         } catch (Exception e) {
//             e.printStackTrace();
//             return ResponseEntity.status(500).body("Lỗi tạo thanh toán VNPay: " + e.getMessage());
//         }
//     }

//     @GetMapping("/vnpay/callback")
//     public ResponseEntity<String> vnpayCallback(@RequestParam Map<String, String> allParams) {
//         try {
//             Long orderId = Long.parseLong(allParams.get("vnp_TxnRef"));
//             String paymentId = allParams.get("vnp_TransactionNo");
//             String responseCode = allParams.get("vnp_ResponseCode");

//             Order order = orderRepository.findById(orderId)
//                     .orElseThrow(() -> new RuntimeException("Order not found"));

//             if ("00".equals(responseCode)) {
//                 order.setPaymentId(paymentId);
//                 order.setOrderStatus("Order Accepted !");
//             } else {
//                 order.setOrderStatus("Order Failed");
//             }
//             orderRepository.save(order);
//             return ResponseEntity.ok("Thanh toán " + ("00".equals(responseCode) ? "thành công" : "thất bại")
//                     + ", OrderId=" + orderId);
//         } catch (Exception e) {
//             e.printStackTrace();
//             return ResponseEntity.status(500).body("Lỗi xử lý callback VNPay");
//         }
//     }

//     private String hmacSHA512(String key, String data) {
//         try {
//             Mac hmac = Mac.getInstance("HmacSHA512");
//             SecretKeySpec secretKeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
//             hmac.init(secretKeySpec);
//             byte[] bytes = hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
//             StringBuilder sb = new StringBuilder();
//             for (byte b : bytes)
//                 sb.append(String.format("%02x", b));
//             return sb.toString();
//         } catch (Exception ex) {
//             throw new RuntimeException("Error creating HMAC SHA512", ex);
//         }
//     }
// }
package com.example.demo_store.controller;

import com.example.demo_store.entity.*;
import com.example.demo_store.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import jakarta.servlet.http.HttpServletRequest;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class PaymentController {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public PaymentController(ProductRepository productRepository,
                             OrderRepository orderRepository) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    // ====================== TẠO THANH TOÁN VNPay ===========================
    @PostMapping("/vnpay/create")
    public ResponseEntity<?> createPayment(@RequestBody Map<String, Object> orderRequest,
                                           HttpServletRequest request) {
        try {
            if (orderRequest == null ||
                    !orderRequest.containsKey("items") ||
                    !orderRequest.containsKey("customerName")) {
                return ResponseEntity.badRequest()
                        .body("Thiếu dữ liệu đơn hàng (customerName, items)");
            }

            String customerName = orderRequest.get("customerName").toString();
            String shippingAddress = orderRequest.getOrDefault("shippingAddress", "Đang cập nhật").toString();
            List<Map<String, Object>> items =
                    (List<Map<String, Object>>) orderRequest.get("items");

            if (items == null || items.isEmpty()) {
                return ResponseEntity.badRequest().body("Giỏ hàng trống");
            }

            // Tính tổng tiền
            double totalAmount = 0;
            for (Map<String, Object> i : items) {
                Long productId = Long.valueOf(i.get("productId").toString());
                int quantity = Integer.parseInt(i.get("quantity").toString());
                Product p = productRepository.findById(productId)
                        .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm: " + productId));
                totalAmount += p.getPriceProduct() * quantity;
            }

            long amountVNPay = Math.round(totalAmount * 100);
            if (amountVNPay < 10000) amountVNPay = 10000;

            // Transaction reference
            String txnRef = "ORDER_" + System.currentTimeMillis();
            String ipAddr = getIpAddress(request);

            Map<String, String> vnp_Params = new HashMap<>();
            vnp_Params.put("vnp_Version", "2.1.0");
            vnp_Params.put("vnp_Command", "pay");
            vnp_Params.put("vnp_TmnCode", "28RPL3AS");
            vnp_Params.put("vnp_Amount", String.valueOf(amountVNPay));
            vnp_Params.put("vnp_CurrCode", "VND");
            vnp_Params.put("vnp_TxnRef", txnRef);
            vnp_Params.put("vnp_OrderInfo", "Thanh toan don hang " + txnRef);
            vnp_Params.put("vnp_OrderType", "other");
            vnp_Params.put("vnp_ReturnUrl", "https://bairnish-maurice-panickingly.ngrok-free.dev/thanh-toan");
            vnp_Params.put("vnp_Locale", "vn");
            vnp_Params.put("vnp_IpAddr", ipAddr);

            SimpleDateFormat sdf = new SimpleDateFormat("yyyyMMddHHmmss");
            Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"));
            vnp_Params.put("vnp_CreateDate", sdf.format(cal.getTime()));
            cal.add(Calendar.MINUTE, 15);
            vnp_Params.put("vnp_ExpireDate", sdf.format(cal.getTime()));

            List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
            Collections.sort(fieldNames);

            StringBuilder query = new StringBuilder();
            for (String fieldName : fieldNames) {
                String fieldValue = vnp_Params.get(fieldName);
                if (fieldValue != null) {
                    query.append(URLEncoder.encode(fieldName, StandardCharsets.UTF_8))
                            .append("=")
                            .append(URLEncoder.encode(fieldValue, StandardCharsets.UTF_8))
                            .append("&");
                }
            }

            String rawHash = query.substring(0, query.length() - 1);
            String vnp_SecureHash = hmacSHA512("HV0KRF4OKY393F44C7O3J6HUUZBPKS29", rawHash);

            String paymentUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?" + rawHash
                    + "&vnp_SecureHash=" + vnp_SecureHash;

            // Trả về FE
            return ResponseEntity.ok(Map.of(
                    "paymentUrl", paymentUrl,
                    "txnRef", txnRef,
                    "customerName", customerName,
                    "shippingAddress", shippingAddress,
                    "items", items
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body("Lỗi tạo thanh toán: " + e.getMessage());
        }
    }

    // ========================== CALLBACK ==============================
    @PostMapping("/vnpay/complete")
    @Transactional
    public ResponseEntity<?> completePayment(@RequestParam Map<String, String> params,
                                             @RequestBody Map<String, Object> orderRequest) {
        try {
            // Kiểm tra thanh toán thành công
            if (!"00".equals(params.get("vnp_ResponseCode"))) {
                return ResponseEntity.ok(Map.of("success", false, "message", "Thanh toán thất bại"));
            }

            // Lấy dữ liệu order từ FE
            String customerName = orderRequest.get("customerName").toString();
            String shippingAddress = orderRequest.getOrDefault("shippingAddress", "Đang cập nhật").toString();
            List<Map<String, Object>> items = (List<Map<String, Object>>) orderRequest.get("items");

            if (items == null || items.isEmpty()) {
                return ResponseEntity.badRequest().body("Không có sản phẩm để lưu order");
            }

            // Tạo order
            Order order = new Order();
            order.setCustomerName(customerName);
            order.setShippingAddress(shippingAddress);
            order.setOrderDate(LocalDateTime.now());
            order.setPaymentMethod("VNPay");
            order.setPaymentId(params.get("vnp_TransactionNo"));
            order.setOrderStatus("PAID");

            List<OrderItem> orderItems = new ArrayList<>();
            for (Map<String, Object> i : items) {
                Long productId = Long.valueOf(i.get("productId").toString());
                int quantity = Integer.parseInt(i.get("quantity").toString());
                Product p = productRepository.findById(productId)
                        .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm: " + productId));

                OrderItem oi = new OrderItem();
                oi.setOrder(order);
                oi.setProduct(p);
                oi.setQuantity(quantity);
                oi.setPrice(p.getPriceProduct());

                orderItems.add(oi);
            }

            order.setItems(orderItems);
            orderRepository.save(order);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Thanh toán và lưu order thành công",
                    "orderId", order.getId(),
                    "transactionId", params.get("vnp_TxnRef")
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                    .body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    // ================= UTIL =======================
    private String getIpAddress(HttpServletRequest request) {
        String ip = request.getHeader("X-FORWARDED-FOR");
        if (ip == null || ip.isEmpty()) ip = request.getHeader("X-REAL-IP");
        if (ip == null || ip.isEmpty()) ip = request.getRemoteAddr();
        return ip.equals("0:0:0:0:0:0:0:1") ? "127.0.0.1" : ip;
    }

    private String hmacSHA512(String key, String data) {
        try {
            Mac hmac = Mac.getInstance("HmacSHA512");
            SecretKeySpec secretKeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
            hmac.init(secretKeySpec);
            byte[] bytes = hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception ex) {
            throw new RuntimeException("HMAC SHA512 Error", ex);
        }
    }
}
