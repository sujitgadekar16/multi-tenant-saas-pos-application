package com.posapp.controller;

import com.posapp.dto.CartItemDTO;
import com.posapp.entity.CartItem;
import com.posapp.service.CartItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart-items")
@RequiredArgsConstructor
public class CartItemController {

    private final CartItemService cartItemService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<CartItem> createCartItem(@RequestBody CartItemDTO cartItemDTO) {
        CartItem cartItem = cartItemService.createCartItem(cartItemDTO);
        return ResponseEntity.ok(cartItem);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<CartItem> updateCartItem(@PathVariable Long id, @RequestBody CartItemDTO cartItemDTO) {
        CartItem cartItem = cartItemService.updateCartItem(id, cartItemDTO);
        return ResponseEntity.ok(cartItem);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<CartItemDTO> getCartItem(@PathVariable Long id) {
        CartItemDTO cartItem = cartItemService.getCartItem(id);
        return ResponseEntity.ok(cartItem);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<CartItemDTO>> getAllCartItems(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) Long cartId) {
        List<CartItemDTO> cartItems = cartItemService.getAllCartItems(tenantId, cartId);
        return ResponseEntity.ok(cartItems);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteCartItem(@PathVariable Long id) {
        cartItemService.deleteCartItem(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/cart/{cartId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> deleteCartItemsByCartId(@PathVariable Long cartId) {
        cartItemService.deleteCartItemsByCartId(cartId);
        return ResponseEntity.noContent().build();
    }
}
