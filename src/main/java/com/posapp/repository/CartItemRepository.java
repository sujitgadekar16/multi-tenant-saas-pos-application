package com.posapp.repository;

import com.posapp.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {

        @Query(value = "SELECT ci.id, ci.tenant_id as tenantId, t.name as tenantName, " +
                        "ci.cart_id as cartId, ci.product_id as productId, ci.product_name as productName, " +
                        "ci.unit_price as unitPrice, ci.quantity, ci.line_total as lineTotal, " +
                        "ci.created_at as createdAt, cu.name as createdByName, " +
                        "ci.updated_at as updatedAt, uu.name as updatedByName " +
                        "FROM cart_items ci " +
                        "LEFT JOIN tenants t ON ci.tenant_id = t.id " +
                        "LEFT JOIN users cu ON ci.created_by_user_id = cu.id " +
                        "LEFT JOIN users uu ON ci.updated_by_user_id = uu.id " +
                        "WHERE (:tenantId IS NULL OR ci.tenant_id = :tenantId) " +
                        "AND (:cartId IS NULL OR ci.cart_id = :cartId) " +
                        "ORDER BY ci.created_at ASC", nativeQuery = true)
        List<Map<String, Object>> findAllCartItems(
                        @Param("tenantId") Long tenantId,
                        @Param("cartId") Long cartId);

        @Query(value = "SELECT ci.id, ci.tenant_id as tenantId, t.name as tenantName, " +
                        "ci.cart_id as cartId, ci.product_id as productId, ci.product_name as productName, " +
                        "ci.unit_price as unitPrice, ci.quantity, ci.line_total as lineTotal, " +
                        "ci.created_at as createdAt, cu.name as createdByName, " +
                        "ci.updated_at as updatedAt, uu.name as updatedByName " +
                        "FROM cart_items ci " +
                        "LEFT JOIN tenants t ON ci.tenant_id = t.id " +
                        "LEFT JOIN users cu ON ci.created_by_user_id = cu.id " +
                        "LEFT JOIN users uu ON ci.updated_by_user_id = uu.id " +
                        "WHERE ci.id = :id", nativeQuery = true)
        Map<String, Object> findCartItemById(@Param("id") Long id);

        List<CartItem> findByCartId(Long cartId);

        void deleteByCartId(Long cartId);
}
