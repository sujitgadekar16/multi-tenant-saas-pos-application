package com.posapp.controller;

import com.posapp.dto.OrderDTO;
import com.posapp.dto.OrderItemDTO;
import com.posapp.entity.Order;
import com.posapp.enums.OrderStatus;
import com.posapp.service.OrderItemService;
import com.posapp.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final OrderItemService orderItemService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Page<OrderDTO>> searchOrders(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<OrderDTO> orders = orderService.searchOrders(tenantId, status, search, page, size);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<OrderDTO> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrder(id));
    }

    @GetMapping("/{id}/items")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<OrderItemDTO>> getOrderItems(@PathVariable Long id) {
        return ResponseEntity.ok(orderItemService.getOrderItemsByOrderId(id));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public ResponseEntity<Order> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        OrderStatus status = OrderStatus.valueOf(payload.get("status"));
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }

    @GetMapping("/top-products")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<Map<String, Object>>> getTopSellingProducts(
            @RequestParam(required = false) Long tenantId) {
        return ResponseEntity.ok(orderService.getTopSellingProducts(tenantId));
    }

    @GetMapping("/top-categories")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<Map<String, Object>>> getTopSellingCategories(
            @RequestParam(required = false) Long tenantId) {
        return ResponseEntity.ok(orderService.getTopSellingCategories(tenantId));
    }

    @GetMapping("/top-internal-partners")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<Map<String, Object>>> getTopInternalPartners(
            @RequestParam(required = false) Long tenantId) {
        return ResponseEntity.ok(orderService.getTopInternalPartners(tenantId));
    }

    @GetMapping("/top-external-partners")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<Map<String, Object>>> getTopExternalPartners(
            @RequestParam(required = false) Long tenantId) {
        return ResponseEntity.ok(orderService.getTopExternalPartners(tenantId));
    }

    @GetMapping("/monthly-stats")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<List<Map<String, Object>>> getMonthlyStats(
            @RequestParam(required = false) Long tenantId,
            @RequestParam int year) {
        return ResponseEntity.ok(orderService.getMonthlyStats(tenantId, year));
    }
}
