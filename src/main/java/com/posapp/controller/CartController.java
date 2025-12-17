package com.posapp.controller;

import com.posapp.dto.CartDTO;
import com.posapp.entity.Cart;
import com.posapp.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/carts")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Cart> createCart(@RequestBody CartDTO cartDTO) {
        Cart cart = cartService.createCart(cartDTO);
        return ResponseEntity.ok(cart);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Cart> updateCart(@PathVariable Long id, @RequestBody CartDTO cartDTO) {
        Cart cart = cartService.updateCart(id, cartDTO);
        return ResponseEntity.ok(cart);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<CartDTO> getCart(@PathVariable Long id) {
        CartDTO cart = cartService.getCart(id);
        return ResponseEntity.ok(cart);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<CartDTO>> getAllCarts(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) Boolean isOpen) {
        List<CartDTO> carts = cartService.getAllCarts(tenantId, isOpen);
        return ResponseEntity.ok(carts);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public ResponseEntity<Void> deleteCart(@PathVariable Long id) {
        cartService.deleteCart(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/recalculate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Void> recalculateCart(@PathVariable Long id) {
        cartService.recalculateCart(id);
        return ResponseEntity.ok().build();
    }
}
