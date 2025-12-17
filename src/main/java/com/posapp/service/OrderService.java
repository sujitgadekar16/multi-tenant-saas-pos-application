package com.posapp.service;

import com.posapp.dto.OrderDTO;
import com.posapp.entity.Cart;
import com.posapp.entity.CartItem;
import com.posapp.entity.Order;
import com.posapp.entity.OrderItem;
import com.posapp.enums.OrderStatus;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.CartItemRepository;
import com.posapp.repository.CartRepository;
import com.posapp.repository.OrderItemRepository;
import com.posapp.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;

    @Transactional
    public Order createOrder(OrderDTO dto) {
        // Generate order number
        String orderNumber = generateOrderNumber(dto.getTenantId());

        Order order = Order.builder()
                .tenantId(dto.getTenantId())
                .cartType(dto.getCartType())
                .tableId(dto.getTableId())
                .internalEmployeeUserId(dto.getInternalEmployeeUserId())
                .externalDeliveryPartnerId(dto.getExternalDeliveryPartnerId())
                .customerName(dto.getCustomerName())
                .customerPhone(dto.getCustomerPhone())
                .customerAddress(dto.getCustomerAddress())
                .paymentMethodId(dto.getPaymentMethodId())
                .discountAmount(dto.getDiscountAmount() != null ? dto.getDiscountAmount() : 0.0)
                .deliveryCharge(dto.getDeliveryCharge() != null ? dto.getDeliveryCharge() : 0.0)
                .subTotal(dto.getSubTotal() != null ? dto.getSubTotal() : 0.0)
                .cgstAmount(dto.getCgstAmount() != null ? dto.getCgstAmount() : 0.0)
                .sgstAmount(dto.getSgstAmount() != null ? dto.getSgstAmount() : 0.0)
                .netAmount(dto.getNetAmount() != null ? dto.getNetAmount() : 0.0)
                .status(dto.getStatus() != null ? dto.getStatus() : OrderStatus.PLACED)
                .orderNumber(orderNumber)
                .orderTime(LocalDateTime.now())
                .build();

        return orderRepository.save(order);
    }

    @Transactional
    public Order createOrderFromCart(Long cartId, Long paymentMethodId, Boolean isPaid) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));

        List<CartItem> cartItems = cartItemRepository.findByCartId(cartId);

        if (cartItems.isEmpty()) {
            throw new IllegalArgumentException("Cannot place order with empty cart");
        }

        // Generate Order
        String orderNumber = generateOrderNumber(cart.getTenantId());

        Order order = Order.builder()
                .tenantId(cart.getTenantId())
                .cartType(cart.getCartType())
                .tableId(cart.getTableId())
                .internalEmployeeUserId(cart.getInternalEmployeeUserId())
                .externalDeliveryPartnerId(cart.getExternalDeliveryPartnerId())
                .customerName(cart.getCustomerName())
                .customerPhone(cart.getCustomerPhone())
                .customerAddress(cart.getCustomerAddress())
                .paymentMethodId(paymentMethodId)
                .discountAmount(cart.getDiscountAmount())
                .deliveryCharge(cart.getDeliveryCharge())
                .subTotal(cart.getSubTotal())
                .cgstAmount(cart.getCgstAmount())
                .sgstAmount(cart.getSgstAmount())
                .netAmount(cart.getNetAmount())
                .status(Boolean.TRUE.equals(isPaid) ? OrderStatus.PAID : OrderStatus.PLACED)
                .orderNumber(orderNumber)
                .orderTime(LocalDateTime.now())
                .build();

        Order savedOrder = orderRepository.save(order);

        // Migrate Items
        for (CartItem ci : cartItems) {
            OrderItem oi = OrderItem.builder()
                    .tenantId(cart.getTenantId())
                    .orderId(savedOrder.getId())
                    .productId(ci.getProductId())
                    .productName(ci.getProductName())
                    .unitPrice(ci.getUnitPrice())
                    .quantity(ci.getQuantity())
                    .lineTotal(ci.getLineTotal())
                    .build();
            orderItemRepository.save(oi);
        }

        // Delete Cart and Items (Clean up after order creation)
        cartItemRepository.deleteAll(cartItems);
        cartRepository.delete(cart);

        return savedOrder;
    }

    @Transactional
    public Order updateOrder(Long id, OrderDTO dto) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        order.setCartType(dto.getCartType());
        order.setTableId(dto.getTableId());
        order.setInternalEmployeeUserId(dto.getInternalEmployeeUserId());
        order.setExternalDeliveryPartnerId(dto.getExternalDeliveryPartnerId());
        order.setCustomerName(dto.getCustomerName());
        order.setCustomerPhone(dto.getCustomerPhone());
        order.setCustomerAddress(dto.getCustomerAddress());
        order.setPaymentMethodId(dto.getPaymentMethodId());
        order.setDiscountAmount(dto.getDiscountAmount());
        order.setDeliveryCharge(dto.getDeliveryCharge());
        order.setSubTotal(dto.getSubTotal());
        order.setCgstAmount(dto.getCgstAmount());
        order.setSgstAmount(dto.getSgstAmount());
        order.setNetAmount(dto.getNetAmount());
        order.setStatus(dto.getStatus());

        return orderRepository.save(order);
    }

    @Transactional
    public Order updateOrderStatus(Long id, OrderStatus status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        order.setStatus(status);
        return orderRepository.save(order);
    }

    public OrderDTO getOrder(Long id) {
        Map<String, Object> row = orderRepository.findOrderById(id);
        if (row == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        return mapToDTO(row);
    }

    public Page<OrderDTO> searchOrders(Long tenantId, String status, String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Map<String, Object>> results = orderRepository.searchOrders(tenantId, status, search, pageable);

        List<OrderDTO> dtos = results.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtos, pageable, results.getTotalElements());
    }

    @Transactional
    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new ResourceNotFoundException("Order not found");
        }
        orderRepository.deleteById(id);
    }

    private String generateOrderNumber(Long tenantId) {
        // Format: TENANT-YYYYMMDD-####
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long todayCount = orderRepository.countOrdersForTenantToday(tenantId);
        String sequence = String.format("%04d", todayCount + 1);

        String orderNumber = String.format("%d-%s-%s", tenantId, dateStr, sequence);

        // Ensure uniqueness
        while (orderRepository.existsByOrderNumber(orderNumber)) {
            todayCount++;
            sequence = String.format("%04d", todayCount + 1);
            orderNumber = String.format("%d-%s-%s", tenantId, dateStr, sequence);
        }

        return orderNumber;
    }

    private OrderDTO mapToDTO(Map<String, Object> row) {
        return OrderDTO.builder()
                .id(((Number) row.get("id")).longValue())
                .tenantId(row.get("tenantId") != null ? ((Number) row.get("tenantId")).longValue() : null)
                .tenantName((String) row.get("tenantName"))
                .cartType(row.get("cartType") != null ? com.posapp.enums.CartType.valueOf((String) row.get("cartType"))
                        : null)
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
                .paymentMethodId(
                        row.get("paymentMethodId") != null ? ((Number) row.get("paymentMethodId")).longValue() : null)
                .paymentMethodName((String) row.get("paymentMethodName"))
                .discountAmount(
                        row.get("discountAmount") != null ? ((Number) row.get("discountAmount")).doubleValue() : 0.0)
                .deliveryCharge(
                        row.get("deliveryCharge") != null ? ((Number) row.get("deliveryCharge")).doubleValue() : 0.0)
                .subTotal(row.get("subTotal") != null ? ((Number) row.get("subTotal")).doubleValue() : 0.0)
                .cgstAmount(row.get("cgstAmount") != null ? ((Number) row.get("cgstAmount")).doubleValue() : 0.0)
                .sgstAmount(row.get("sgstAmount") != null ? ((Number) row.get("sgstAmount")).doubleValue() : 0.0)
                .netAmount(row.get("netAmount") != null ? ((Number) row.get("netAmount")).doubleValue() : 0.0)
                .status(row.get("status") != null ? OrderStatus.valueOf((String) row.get("status")) : null)
                .orderNumber((String) row.get("orderNumber"))
                .orderTime(row.get("orderTime") != null ? row.get("orderTime").toString() : null)
                .createdAt(row.get("createdAt") != null ? row.get("createdAt").toString() : null)
                .createdByName((String) row.get("createdByName"))
                .updatedAt(row.get("updatedAt") != null ? row.get("updatedAt").toString() : null)
                .updatedByName((String) row.get("updatedByName"))
                .build();
    }

    public List<Map<String, Object>> getTopSellingProducts(Long tenantId) {
        return orderRepository.findTopSellingProducts(tenantId);
    }

    public List<Map<String, Object>> getTopSellingCategories(Long tenantId) {
        return orderRepository.findTopSellingCategories(tenantId);
    }

    public List<Map<String, Object>> getTopInternalPartners(Long tenantId) {
        return orderRepository.findTopInternalPartners(tenantId);
    }

    public List<Map<String, Object>> getTopExternalPartners(Long tenantId) {
        return orderRepository.findTopExternalPartners(tenantId);
    }

    public List<Map<String, Object>> getMonthlyStats(Long tenantId, int year) {
        return orderRepository.findMonthlyStats(tenantId, year);
    }
}
