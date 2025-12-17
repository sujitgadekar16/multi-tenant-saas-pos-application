package com.posapp.controller;

import com.posapp.dto.CartDTO;
import com.posapp.dto.CartItemDTO;
import com.posapp.entity.Cart;
import com.posapp.entity.CartItem;
import com.posapp.entity.Order;
import com.posapp.service.CartService;
import com.posapp.service.CartItemService;
import com.posapp.service.OrderService;
import com.posapp.dto.SplitCartRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pos")
@RequiredArgsConstructor
public class PosController {

    private final CartService cartService;
    private final CartItemService cartItemService;
    private final OrderService orderService;

    // Get all open carts for POS
    @GetMapping("/carts")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<CartDTO>> getOpenCarts(@RequestParam Long tenantId) {
        List<CartDTO> carts = cartService.getAllCarts(tenantId, true);
        return ResponseEntity.ok(carts);
    }

    // Create new cart
    @PostMapping("/carts")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Cart> createCart(@RequestBody CartDTO cartDTO) {
        Cart cart = cartService.createCart(cartDTO);
        return ResponseEntity.ok(cart);
    }

    // Split cart
    @PostMapping("/carts/split")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Cart> splitCart(@RequestBody SplitCartRequest request) {
        Cart newCart = cartService.splitCart(request);
        return ResponseEntity.ok(newCart);
    }

    // Delete cart
    @DeleteMapping("/carts/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteCart(@PathVariable Long id) {
        cartService.deleteCart(id);
        return ResponseEntity.noContent().build();
    }

    // Get cart with items
    @GetMapping("/carts/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Map<String, Object>> getCartWithItems(@PathVariable Long id) {
        CartDTO cart = cartService.getCart(id);
        List<CartItemDTO> items = cartItemService.getAllCartItems(null, id);

        Map<String, Object> response = new HashMap<>();
        response.put("cart", cart);
        response.put("items", items);

        return ResponseEntity.ok(response);
    }

    // Add item to cart
    @PostMapping("/carts/{cartId}/items")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<CartItem> addItemToCart(
            @PathVariable Long cartId,
            @RequestBody CartItemDTO itemDTO) {
        itemDTO.setCartId(cartId);
        CartItem item = cartItemService.createCartItem(itemDTO);
        return ResponseEntity.ok(item);
    }

    // Update cart item
    @PutMapping("/carts/{cartId}/items/{itemId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<CartItem> updateCartItem(
            @PathVariable Long cartId,
            @PathVariable Long itemId,
            @RequestBody CartItemDTO itemDTO) {
        CartItem item = cartItemService.updateCartItem(itemId, itemDTO);
        return ResponseEntity.ok(item);
    }

    // Delete cart item
    @DeleteMapping("/carts/{cartId}/items/{itemId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteCartItem(
            @PathVariable Long cartId,
            @PathVariable Long itemId) {
        cartItemService.deleteCartItem(itemId);
        return ResponseEntity.noContent().build();
    }

    // Update cart metadata (discount, customer info)
    @PutMapping("/carts/{id}/meta")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Cart> updateCartMeta(
            @PathVariable Long id,
            @RequestBody CartDTO cartDTO) {
        Cart cart = cartService.updateCart(id, cartDTO);
        cartService.recalculateCart(id);
        return ResponseEntity.ok(cart);
    }

    // Get bill details
    @GetMapping("/carts/{id}/bill")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Map<String, Object>> getBill(@PathVariable Long id) {
        CartDTO cart = cartService.getCart(id);
        List<CartItemDTO> items = cartItemService.getAllCartItems(null, id);

        Map<String, Object> bill = new HashMap<>();
        bill.put("cart", cart);
        bill.put("items", items);

        return ResponseEntity.ok(bill);
    }

    // Place order (convert cart to order)
    @PostMapping("/carts/{id}/place-order")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Map<String, Object>> placeOrder(
            @PathVariable Long id,
            @RequestBody Map<String, Object> payload) {

        Long paymentMethodId = payload.get("paymentMethodId") != null
                ? ((Number) payload.get("paymentMethodId")).longValue()
                : null;

        Boolean isPaid = payload.get("isPaid") != null
                ? (Boolean) payload.get("isPaid")
                : false;

        // Use OrderService to migrate cart to order
        Order order = orderService.createOrderFromCart(id, paymentMethodId, isPaid);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Order placed successfully");
        response.put("orderId", order.getId());
        response.put("orderNumber", order.getOrderNumber());

        return ResponseEntity.ok(response);
    }

    // Get recent orders for POS
    @GetMapping("/orders/recent")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<org.springframework.data.domain.Page<com.posapp.dto.OrderDTO>> getRecentOrders(
            @RequestParam Long tenantId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(orderService.searchOrders(tenantId, null, null, page, size));
    }
}
