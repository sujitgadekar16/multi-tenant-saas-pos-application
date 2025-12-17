package com.posapp.service;

import com.posapp.dto.CartItemDTO;
import com.posapp.entity.Cart;
import com.posapp.entity.CartItem;
import com.posapp.entity.Product;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.CartItemRepository;
import com.posapp.repository.CartRepository;
import com.posapp.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartItemService {

    private final CartItemRepository cartItemRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;

    @Transactional
    public CartItem createCartItem(CartItemDTO dto) {
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        double lineTotal = product.getSellingPrice() * dto.getQuantity();

        CartItem cartItem = CartItem.builder()
                .tenantId(dto.getTenantId())
                .cartId(dto.getCartId())
                .productId(dto.getProductId())
                .productName(product.getName())
                .unitPrice(product.getSellingPrice())
                .quantity(dto.getQuantity())
                .lineTotal(lineTotal)
                .build();

        CartItem saved = cartItemRepository.save(cartItem);

        updateCartSubTotal(dto.getCartId());

        return saved;
    }

    @Transactional
    public CartItem updateCartItem(Long id, CartItemDTO dto) {
        CartItem cartItem = cartItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        double lineTotal = dto.getUnitPrice() * dto.getQuantity();

        cartItem.setQuantity(dto.getQuantity());
        cartItem.setUnitPrice(dto.getUnitPrice());
        cartItem.setLineTotal(lineTotal);

        CartItem saved = cartItemRepository.save(cartItem);

        updateCartSubTotal(cartItem.getCartId());

        return saved;
    }

    @Transactional
    public void updateCartSubTotal(Long cartId) {
        List<Map<String, Object>> items = cartItemRepository.findAllCartItems(null, cartId);

        double subTotal = items.stream()
                .mapToDouble(item -> {
                    Object lineTotalObj = item.get("lineTotal");
                    return lineTotalObj != null ? ((Number) lineTotalObj).doubleValue() : 0.0;
                })
                .sum();

        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        cart.setSubTotal(subTotal);
        cartRepository.save(cart);

        cartService.recalculateCart(cartId);
    }

    public CartItemDTO getCartItem(Long id) {
        Map<String, Object> row = cartItemRepository.findCartItemById(id);
        if (row == null) {
            throw new ResourceNotFoundException("Cart item not found");
        }
        return mapToDTO(row);
    }

    public List<CartItemDTO> getAllCartItems(Long tenantId, Long cartId) {
        List<Map<String, Object>> results = cartItemRepository.findAllCartItems(tenantId, cartId);
        return results.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteCartItem(Long id) {
        CartItem cartItem = cartItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        Long cartId = cartItem.getCartId();
        cartItemRepository.deleteById(id);

        updateCartSubTotal(cartId);
    }

    @Transactional
    public void deleteCartItemsByCartId(Long cartId) {
        cartItemRepository.deleteByCartId(cartId);
    }

    private CartItemDTO mapToDTO(Map<String, Object> row) {
        return CartItemDTO.builder()
                .id(((Number) row.get("id")).longValue())
                .tenantId(row.get("tenantId") != null ? ((Number) row.get("tenantId")).longValue() : null)
                .tenantName((String) row.get("tenantName"))
                .cartId(row.get("cartId") != null ? ((Number) row.get("cartId")).longValue() : null)
                .productId(row.get("productId") != null ? ((Number) row.get("productId")).longValue() : null)
                .productName((String) row.get("productName"))
                .unitPrice(row.get("unitPrice") != null ? ((Number) row.get("unitPrice")).doubleValue() : 0.0)
                .quantity(row.get("quantity") != null ? ((Number) row.get("quantity")).intValue() : 0)
                .lineTotal(row.get("lineTotal") != null ? ((Number) row.get("lineTotal")).doubleValue() : 0.0)
                .createdAt(row.get("createdAt") != null ? row.get("createdAt").toString() : null)
                .createdByName((String) row.get("createdByName"))
                .updatedAt(row.get("updatedAt") != null ? row.get("updatedAt").toString() : null)
                .updatedByName((String) row.get("updatedByName"))
                .build();
    }
}
