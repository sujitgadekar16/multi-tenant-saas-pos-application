package com.posapp.service;

import com.posapp.dto.CartDTO;
import com.posapp.entity.Cart;
import com.posapp.entity.ExternalPartner;
import com.posapp.entity.Tenant;
import com.posapp.enums.CartType;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.CartRepository;
import com.posapp.repository.ExternalPartnerRepository;
import com.posapp.repository.TenantRepository;
import com.posapp.repository.CartItemRepository;
import com.posapp.entity.CartItem;
import com.posapp.dto.SplitCartRequest;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final TenantRepository tenantRepository;
    private final ExternalPartnerRepository externalPartnerRepository;
    private final CartItemRepository cartItemRepository;

    @Transactional
    public Cart createCart(CartDTO dto) {
        Cart cart = Cart.builder()
                .tenantId(dto.getTenantId())
                .cartType(dto.getCartType())
                .tableId(dto.getTableId())
                .internalEmployeeUserId(dto.getInternalEmployeeUserId())
                .externalDeliveryPartnerId(dto.getExternalDeliveryPartnerId())
                .customerName(dto.getCustomerName())
                .customerPhone(dto.getCustomerPhone())
                .customerAddress(dto.getCustomerAddress())
                .discountAmount(dto.getDiscountAmount() != null ? dto.getDiscountAmount() : 0.0)
                .deliveryCharge(dto.getDeliveryCharge() != null ? dto.getDeliveryCharge() : 0.0)
                .subTotal(dto.getSubTotal() != null ? dto.getSubTotal() : 0.0)
                .cgstAmount(dto.getCgstAmount() != null ? dto.getCgstAmount() : 0.0)
                .sgstAmount(dto.getSgstAmount() != null ? dto.getSgstAmount() : 0.0)
                .netAmount(dto.getNetAmount() != null ? dto.getNetAmount() : 0.0)
                .isOpen(dto.getIsOpen() != null ? dto.getIsOpen() : true)
                .build();

        return cartRepository.save(cart);
    }

    @Transactional
    public Cart updateCart(Long id, CartDTO dto) {
        Cart cart = cartRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        if (dto.getCartType() != null)
            cart.setCartType(dto.getCartType());
        if (dto.getTableId() != null)
            cart.setTableId(dto.getTableId());
        if (dto.getInternalEmployeeUserId() != null)
            cart.setInternalEmployeeUserId(dto.getInternalEmployeeUserId());
        if (dto.getExternalDeliveryPartnerId() != null)
            cart.setExternalDeliveryPartnerId(dto.getExternalDeliveryPartnerId());
        if (dto.getCustomerName() != null)
            cart.setCustomerName(dto.getCustomerName());
        if (dto.getCustomerPhone() != null)
            cart.setCustomerPhone(dto.getCustomerPhone());
        if (dto.getCustomerAddress() != null)
            cart.setCustomerAddress(dto.getCustomerAddress());
        if (dto.getDiscountAmount() != null)
            cart.setDiscountAmount(dto.getDiscountAmount());
        if (dto.getDeliveryCharge() != null)
            cart.setDeliveryCharge(dto.getDeliveryCharge());
        if (dto.getSubTotal() != null)
            cart.setSubTotal(dto.getSubTotal());
        if (dto.getCgstAmount() != null)
            cart.setCgstAmount(dto.getCgstAmount());
        if (dto.getSgstAmount() != null)
            cart.setSgstAmount(dto.getSgstAmount());
        if (dto.getNetAmount() != null)
            cart.setNetAmount(dto.getNetAmount());
        if (dto.getIsOpen() != null)
            cart.setIsOpen(dto.getIsOpen());

        return cartRepository.save(cart);
    }

    @Transactional
    public void recalculateCart(Long cartId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        Tenant tenant = tenantRepository.findById(cart.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        // Recalculate SubTotal from Items
        List<CartItem> items = cartItemRepository.findByCartId(cartId);
        double calculatedSubTotal = items.stream()
                .mapToDouble(CartItem::getLineTotal)
                .sum();
        cart.setSubTotal(calculatedSubTotal);

        double subTotal = cart.getSubTotal();
        double discount = cart.getDiscountAmount();
        double taxableAmount = Math.max(0, subTotal - discount);

        double deliveryCharge = 0.0;
        if (cart.getExternalDeliveryPartnerId() != null) {
            ExternalPartner partner = externalPartnerRepository.findById(cart.getExternalDeliveryPartnerId())
                    .orElse(null);
            if (partner != null) {
                if (partner.getIsExtraChargeInPercentage()) {
                    deliveryCharge = subTotal * (partner.getExtraChargePerOrder() / 100.0);
                } else {
                    deliveryCharge = partner.getExtraChargePerOrder();
                }
            }
        }
        cart.setDeliveryCharge(deliveryCharge);

        double cgstPercent = tenant.getCgstPercent() != null ? tenant.getCgstPercent().doubleValue() : 0.0;
        double sgstPercent = tenant.getSgstPercent() != null ? tenant.getSgstPercent().doubleValue() : 0.0;

        cart.setCgstAmount(taxableAmount * cgstPercent / 100.0);
        cart.setSgstAmount(taxableAmount * sgstPercent / 100.0);

        cart.setNetAmount(taxableAmount + cart.getCgstAmount() + cart.getSgstAmount() + deliveryCharge);

        cartRepository.save(cart);
    }

    public CartDTO getCart(Long id) {
        Map<String, Object> row = cartRepository.findCartById(id);
        if (row == null) {
            throw new ResourceNotFoundException("Cart not found");
        }
        return mapToDTO(row);
    }

    public List<CartDTO> getAllCarts(Long tenantId, Boolean isOpen) {
        List<Map<String, Object>> results = cartRepository.findAllCarts(tenantId, isOpen);
        return results.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteCart(Long id) {
        if (!cartRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cart not found");
        }
        // explicitly delete items
        List<CartItem> items = cartItemRepository.findByCartId(id);
        cartItemRepository.deleteAll(items);

        cartRepository.deleteById(id);
    }

    @Transactional
    public Cart splitCart(SplitCartRequest request) {
        Cart sourceCart = cartRepository.findById(request.getSourceCartId())
                .orElseThrow(() -> new ResourceNotFoundException("Source Cart not found"));

        if (!Boolean.TRUE.equals(sourceCart.getIsOpen())) {
            throw new IllegalArgumentException("Cannot split a closed cart");
        }

        // Create new independent cart
        Cart newCart = Cart.builder()
                .tenantId(sourceCart.getTenantId())
                .cartType(sourceCart.getCartType())
                .tableId(sourceCart.getTableId()) // Same table
                .internalEmployeeUserId(sourceCart.getInternalEmployeeUserId()) // Same employee initially
                .isOpen(true)
                // Reset Customer info as per requirement (different customer)
                .customerName(null)
                .customerPhone(null)
                .customerAddress(null)
                // Reset Totals
                .subTotal(0.0)
                .discountAmount(0.0)
                .deliveryCharge(0.0) // Can be recalculated
                .cgstAmount(0.0)
                .sgstAmount(0.0)
                .netAmount(0.0)
                .build();

        newCart = cartRepository.save(newCart);

        // Move Items
        for (SplitCartRequest.SplitCartItem splitItem : request.getItems()) {
            CartItem originalItem = cartItemRepository.findById(splitItem.getCartItemId())
                    .orElseThrow(
                            () -> new ResourceNotFoundException("Cart Item not found: " + splitItem.getCartItemId()));

            if (!originalItem.getCartId().equals(sourceCart.getId())) {
                continue; // Skip items not belonging to source cart
            }

            int moveQty = splitItem.getQuantity();
            if (moveQty <= 0)
                continue;

            if (moveQty >= originalItem.getQuantity()) {
                // Move entire item
                originalItem.setCartId(newCart.getId());
                cartItemRepository.save(originalItem);
            } else {
                // Partial split
                // 1. Decrease original
                originalItem.setQuantity(originalItem.getQuantity() - moveQty);
                // Recalculate original item total price (assuming simple mult for now, or just
                // let recalculateCart handle specific logic if unitPrice is field)
                // Assuming unitPrice is stored. I need to check CartItem structure.
                // Standard logic: totalPrice = unitPrice * qty.
                if (originalItem.getUnitPrice() != null) {
                    originalItem.setLineTotal(originalItem.getUnitPrice() * originalItem.getQuantity());
                }
                cartItemRepository.save(originalItem);

                // 2. Create new item
                CartItem newItem = CartItem.builder()
                        .tenantId(sourceCart.getTenantId())
                        .cartId(newCart.getId())
                        .productId(originalItem.getProductId())
                        .productName(originalItem.getProductName())
                        .quantity(moveQty)
                        .unitPrice(originalItem.getUnitPrice())
                        .lineTotal(originalItem.getUnitPrice() * moveQty)
                        // Copy other fields if necessary (taxes, variants)
                        .build();
                cartItemRepository.save(newItem);
            }
        }

        // Recalculate totals for both carts
        recalculateCart(sourceCart.getId());
        recalculateCart(newCart.getId());

        return newCart;
    }

    private CartDTO mapToDTO(Map<String, Object> row) {
        return CartDTO.builder()
                .id(((Number) row.get("id")).longValue())
                .tenantId(row.get("tenantId") != null ? ((Number) row.get("tenantId")).longValue() : null)
                .tenantName((String) row.get("tenantName"))
                .cartType(row.get("cartType") != null ? CartType.valueOf((String) row.get("cartType")) : null)
                .tableId(row.get("tableId") != null ? ((Number) row.get("tableId")).longValue() : null)
                .tableName((String) row.get("tableName"))
                .internalEmployeeUserId(row.get("internalEmployeeUserId") != null
                        ? ((Number) row.get("internalEmployeeUserId")).longValue()
                        : null)
                .internalEmployeeName((String) row.get("internalEmployeeName"))
                .externalDeliveryPartnerId(row.get("externalDeliveryPartnerId") != null
                        ? ((Number) row.get("externalDeliveryPartnerId")).longValue()
                        : null)
                .externalDeliveryPartnerName((String) row.get("externalDeliveryPartnerName"))
                .customerName((String) row.get("customerName"))
                .customerPhone((String) row.get("customerPhone"))
                .customerAddress((String) row.get("customerAddress"))
                .paymentMethodId(null)
                .paymentMethodName(null)
                .discountAmount(
                        row.get("discountAmount") != null ? ((Number) row.get("discountAmount")).doubleValue() : 0.0)
                .deliveryCharge(
                        row.get("deliveryCharge") != null ? ((Number) row.get("deliveryCharge")).doubleValue() : 0.0)
                .subTotal(row.get("subTotal") != null ? ((Number) row.get("subTotal")).doubleValue() : 0.0)
                .cgstAmount(row.get("cgstAmount") != null ? ((Number) row.get("cgstAmount")).doubleValue() : 0.0)
                .sgstAmount(row.get("sgstAmount") != null ? ((Number) row.get("sgstAmount")).doubleValue() : 0.0)
                .netAmount(row.get("netAmount") != null ? ((Number) row.get("netAmount")).doubleValue() : 0.0)
                .totalItems(row.get("totalItems") != null ? ((Number) row.get("totalItems")).intValue() : 0)
                .isOpen((Boolean) row.get("isOpen"))
                .createdAt(row.get("createdAt") != null ? row.get("createdAt").toString() : null)
                .createdByName((String) row.get("createdByName"))
                .updatedAt(row.get("updatedAt") != null ? row.get("updatedAt").toString() : null)
                .updatedByName((String) row.get("updatedByName"))
                .build();
    }
}
