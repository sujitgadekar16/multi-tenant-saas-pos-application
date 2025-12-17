package com.posapp.service;

import com.posapp.dto.OrderItemDTO;
import com.posapp.entity.OrderItem;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.OrderItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderItemService {

    private final OrderItemRepository orderItemRepository;

    @Transactional
    public OrderItem createOrderItem(OrderItemDTO dto) {
        // Calculate line total
        double lineTotal = dto.getUnitPrice() * dto.getQuantity();

        OrderItem orderItem = OrderItem.builder()
                .tenantId(dto.getTenantId())
                .orderId(dto.getOrderId())
                .productId(dto.getProductId())
                .productName(dto.getProductName())
                .unitPrice(dto.getUnitPrice())
                .quantity(dto.getQuantity())
                .lineTotal(lineTotal)
                .build();

        return orderItemRepository.save(orderItem);
    }

    @Transactional
    public OrderItem updateOrderItem(Long id, OrderItemDTO dto) {
        OrderItem orderItem = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order item not found"));

        // Recalculate line total
        double lineTotal = dto.getUnitPrice() * dto.getQuantity();

        orderItem.setProductName(dto.getProductName());
        orderItem.setQuantity(dto.getQuantity());
        orderItem.setUnitPrice(dto.getUnitPrice());
        orderItem.setLineTotal(lineTotal);

        return orderItemRepository.save(orderItem);
    }

    public OrderItemDTO getOrderItem(Long id) {
        Map<String, Object> row = orderItemRepository.findOrderItemById(id);
        if (row == null) {
            throw new ResourceNotFoundException("Order item not found");
        }
        return mapToDTO(row);
    }

    public List<OrderItemDTO> getOrderItemsByOrderId(Long orderId) {
        List<Map<String, Object>> results = orderItemRepository.findByOrderId(orderId);
        return results.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteOrderItem(Long id) {
        if (!orderItemRepository.existsById(id)) {
            throw new ResourceNotFoundException("Order item not found");
        }
        orderItemRepository.deleteById(id);
    }

    @Transactional
    public void deleteOrderItemsByOrderId(Long orderId) {
        orderItemRepository.deleteByOrderId(orderId);
    }

    private OrderItemDTO mapToDTO(Map<String, Object> row) {
        return OrderItemDTO.builder()
                .id(((Number) row.get("id")).longValue())
                .tenantId(row.get("tenantId") != null ? ((Number) row.get("tenantId")).longValue() : null)
                .tenantName((String) row.get("tenantName"))
                .orderId(row.get("orderId") != null ? ((Number) row.get("orderId")).longValue() : null)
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
