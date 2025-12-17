package com.posapp.repository;

import com.posapp.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query(value = "SELECT oi.id, oi.tenant_id as tenantId, t.name as tenantName, " +
            "oi.order_id as orderId, oi.product_id as productId, oi.product_name as productName, " +
            "oi.unit_price as unitPrice, oi.quantity, oi.line_total as lineTotal, " +
            "oi.created_at as createdAt, cu.name as createdByName, " +
            "oi.updated_at as updatedAt, uu.name as updatedByName " +
            "FROM order_items oi " +
            "LEFT JOIN tenants t ON oi.tenant_id = t.id " +
            "LEFT JOIN users cu ON oi.created_by_user_id = cu.id " +
            "LEFT JOIN users uu ON oi.updated_by_user_id = uu.id " +
            "WHERE oi.order_id = :orderId " +
            "ORDER BY oi.created_at ASC", nativeQuery = true)
    List<Map<String, Object>> findByOrderId(@Param("orderId") Long orderId);

    @Query(value = "SELECT oi.id, oi.tenant_id as tenantId, t.name as tenantName, " +
            "oi.order_id as orderId, oi.product_id as productId, oi.product_name as productName, " +
            "oi.unit_price as unitPrice, oi.quantity, oi.line_total as lineTotal, " +
            "oi.created_at as createdAt, cu.name as createdByName, " +
            "oi.updated_at as updatedAt, uu.name as updatedByName " +
            "FROM order_items oi " +
            "LEFT JOIN tenants t ON oi.tenant_id = t.id " +
            "LEFT JOIN users cu ON oi.created_by_user_id = cu.id " +
            "LEFT JOIN users uu ON oi.updated_by_user_id = uu.id " +
            "WHERE oi.id = :id", nativeQuery = true)
    Map<String, Object> findOrderItemById(@Param("id") Long id);

    void deleteByOrderId(Long orderId);
}
