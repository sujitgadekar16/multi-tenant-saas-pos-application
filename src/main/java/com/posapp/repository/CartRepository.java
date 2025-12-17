package com.posapp.repository;

import com.posapp.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {

        @Query(value = "SELECT c.id, c.tenant_id as tenantId, t.name as tenantName, " +
                        "c.cart_type as cartType, c.table_id as tableId, tb.name as tableName, " +
                        "c.internal_employee_user_id as internalEmployeeUserId, u.name as internalEmployeeName, " +
                        "c.external_delivery_partner_id as externalDeliveryPartnerId, ep.name as externalDeliveryPartnerName, "
                        +
                        "c.customer_name as customerName, c.customer_phone as customerPhone, " +
                        "c.customer_address as customerAddress, c.discount_amount as discountAmount, " +
                        "c.delivery_charge as deliveryCharge, " +
                        "c.sub_total as subTotal, c.cgst_amount as cgstAmount, c.sgst_amount as sgstAmount, " +
                        "c.net_amount as netAmount, c.is_open as isOpen, " +
                        "(SELECT COUNT(*) FROM cart_items ci WHERE ci.cart_id = c.id) as totalItems, " +
                        "c.created_at as createdAt, cu.name as createdByName, " +
                        "c.updated_at as updatedAt, uu.name as updatedByName " +
                        "FROM carts c " +
                        "LEFT JOIN tenants t ON c.tenant_id = t.id " +
                        "LEFT JOIN tables tb ON c.table_id = tb.id " +
                        "LEFT JOIN users u ON c.internal_employee_user_id = u.id " +
                        "LEFT JOIN external_partners ep ON c.external_delivery_partner_id = ep.id " +
                        "LEFT JOIN users cu ON c.created_by_user_id = cu.id " +
                        "LEFT JOIN users uu ON c.updated_by_user_id = uu.id " +
                        "WHERE (:tenantId IS NULL OR c.tenant_id = :tenantId) " +
                        "AND (:isOpen IS NULL OR c.is_open = :isOpen) " +
                        "ORDER BY c.created_at DESC", nativeQuery = true)
        List<Map<String, Object>> findAllCarts(
                        @Param("tenantId") Long tenantId,
                        @Param("isOpen") Boolean isOpen);

        @Query(value = "SELECT c.id, c.tenant_id as tenantId, t.name as tenantName, " +
                        "c.cart_type as cartType, c.table_id as tableId, tb.name as tableName, " +
                        "c.internal_employee_user_id as internalEmployeeUserId, u.name as internalEmployeeName, " +
                        "c.external_delivery_partner_id as externalDeliveryPartnerId, ep.name as externalDeliveryPartnerName, "
                        +
                        "c.customer_name as customerName, c.customer_phone as customerPhone, " +
                        "c.customer_address as customerAddress, c.discount_amount as discountAmount, " +
                        "c.delivery_charge as deliveryCharge, " +
                        "c.sub_total as subTotal, c.cgst_amount as cgstAmount, c.sgst_amount as sgstAmount, " +
                        "c.net_amount as netAmount, c.is_open as isOpen, " +
                        "(SELECT COUNT(*) FROM cart_items ci WHERE ci.cart_id = c.id) as totalItems, " +
                        "c.created_at as createdAt, cu.name as createdByName, " +
                        "c.updated_at as updatedAt, uu.name as updatedByName " +
                        "FROM carts c " +
                        "LEFT JOIN tenants t ON c.tenant_id = t.id " +
                        "LEFT JOIN tables tb ON c.table_id = tb.id " +
                        "LEFT JOIN users u ON c.internal_employee_user_id = u.id " +
                        "LEFT JOIN external_partners ep ON c.external_delivery_partner_id = ep.id " +
                        "LEFT JOIN users cu ON c.created_by_user_id = cu.id " +
                        "LEFT JOIN users uu ON c.updated_by_user_id = uu.id " +
                        "WHERE c.id = :id", nativeQuery = true)
        Map<String, Object> findCartById(@Param("id") Long id);
}
