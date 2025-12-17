package com.posapp.repository;

import com.posapp.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

        @Query(value = "SELECT o.id, o.tenant_id as tenantId, t.name as tenantName, " +
                        "o.cart_type as cartType, o.table_id as tableId, tb.name as tableName, " +
                        "o.internal_employee_user_id as internalEmployeeUserId, u.name as internalEmployeeName, " +
                        "o.external_delivery_partner_id as externalDeliveryPartnerId, ep.name as externalDeliveryPartnerName, "
                        +
                        "o.customer_name as customerName, o.customer_phone as customerPhone, " +
                        "o.customer_address as customerAddress, o.payment_method_id as paymentMethodId, " +
                        "pm.name as paymentMethodName, o.discount_amount as discountAmount, " +
                        "o.delivery_charge as deliveryCharge, " +
                        "o.sub_total as subTotal, o.cgst_amount as cgstAmount, o.sgst_amount as sgstAmount, " +
                        "o.net_amount as netAmount, o.status, o.order_number as orderNumber, " +
                        "o.order_time as orderTime, o.created_at as createdAt, cu.name as createdByName, " +
                        "o.updated_at as updatedAt, uu.name as updatedByName " +
                        "FROM orders o " +
                        "LEFT JOIN tenants t ON o.tenant_id = t.id " +
                        "LEFT JOIN tables tb ON o.table_id = tb.id " +
                        "LEFT JOIN users u ON o.internal_employee_user_id = u.id " +
                        "LEFT JOIN external_partners ep ON o.external_delivery_partner_id = ep.id " +
                        "LEFT JOIN payment_methods pm ON o.payment_method_id = pm.id " +
                        "LEFT JOIN users cu ON o.created_by_user_id = cu.id " +
                        "LEFT JOIN users uu ON o.updated_by_user_id = uu.id " +
                        "WHERE (:tenantId IS NULL OR o.tenant_id = :tenantId) " +
                        "AND (:status IS NULL OR o.status = :status) " +
                        "AND (:search IS NULL OR " +
                        "LOWER(o.order_number) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
                        "LOWER(o.customer_name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
                        "LOWER(o.customer_phone) LIKE LOWER(CONCAT('%', :search, '%'))) " +
                        "ORDER BY o.order_time DESC", countQuery = "SELECT COUNT(*) FROM orders o " +
                                        "WHERE (:tenantId IS NULL OR o.tenant_id = :tenantId) " +
                                        "AND (:status IS NULL OR o.status = :status) " +
                                        "AND (:search IS NULL OR " +
                                        "LOWER(o.order_number) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
                                        "LOWER(o.customer_name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
                                        "LOWER(o.customer_phone) LIKE LOWER(CONCAT('%', :search, '%')))", nativeQuery = true)
        Page<Map<String, Object>> searchOrders(
                        @Param("tenantId") Long tenantId,
                        @Param("status") String status,
                        @Param("search") String search,
                        Pageable pageable);

        @Query(value = "SELECT o.id, o.tenant_id as tenantId, t.name as tenantName, " +
                        "o.cart_type as cartType, o.table_id as tableId, tb.name as tableName, " +
                        "o.internal_employee_user_id as internalEmployeeUserId, u.name as internalEmployeeName, " +
                        "o.external_delivery_partner_id as externalDeliveryPartnerId, ep.name as externalDeliveryPartnerName, "
                        +
                        "o.customer_name as customerName, o.customer_phone as customerPhone, " +
                        "o.customer_address as customerAddress, o.payment_method_id as paymentMethodId, " +
                        "pm.name as paymentMethodName, o.discount_amount as discountAmount, " +
                        "o.delivery_charge as deliveryCharge, " +
                        "o.sub_total as subTotal, o.cgst_amount as cgstAmount, o.sgst_amount as sgstAmount, " +
                        "o.net_amount as netAmount, o.status, o.order_number as orderNumber, " +
                        "o.order_time as orderTime, o.created_at as createdAt, cu.name as createdByName, " +
                        "o.updated_at as updatedAt, uu.name as updatedByName " +
                        "FROM orders o " +
                        "LEFT JOIN tenants t ON o.tenant_id = t.id " +
                        "LEFT JOIN tables tb ON o.table_id = tb.id " +
                        "LEFT JOIN users u ON o.internal_employee_user_id = u.id " +
                        "LEFT JOIN external_partners ep ON o.external_delivery_partner_id = ep.id " +
                        "LEFT JOIN payment_methods pm ON o.payment_method_id = pm.id " +
                        "LEFT JOIN users cu ON o.created_by_user_id = cu.id " +
                        "LEFT JOIN users uu ON o.updated_by_user_id = uu.id " +
                        "WHERE o.id = :id", nativeQuery = true)
        Map<String, Object> findOrderById(@Param("id") Long id);

        @Query("SELECT COUNT(o) FROM Order o WHERE o.tenantId = :tenantId " +
                        "AND FUNCTION('DATE', o.orderTime) = FUNCTION('DATE', CURRENT_DATE)")
        long countOrdersForTenantToday(@Param("tenantId") Long tenantId);

        boolean existsByOrderNumber(String orderNumber);

        @Query(value = "SELECT oi.product_id as productId, oi.product_name as productName, " +
                        "SUM(oi.quantity) as totalQty, SUM(oi.line_total) as totalAmount " +
                        "FROM order_items oi " +
                        "JOIN orders o ON oi.order_id = o.id " +
                        "WHERE (:tenantId IS NULL OR o.tenant_id = :tenantId) " +
                        "AND o.status = 'PAID' " +
                        "GROUP BY oi.product_id, oi.product_name " +
                        "ORDER BY totalQty DESC " +
                        "LIMIT 5", nativeQuery = true)
        List<Map<String, Object>> findTopSellingProducts(@Param("tenantId") Long tenantId);

        @Query(value = "SELECT c.name as categoryName, SUM(oi.quantity) as totalQty " +
                        "FROM order_items oi " +
                        "JOIN orders o ON oi.order_id = o.id " +
                        "JOIN products p ON oi.product_id = p.id " +
                        "JOIN categories c ON p.category_id = c.id " +
                        "WHERE (:tenantId IS NULL OR o.tenant_id = :tenantId) " +
                        "AND o.status = 'PAID' " +
                        "GROUP BY c.id, c.name " +
                        "ORDER BY totalQty DESC " +
                        "LIMIT 5", nativeQuery = true)
        List<Map<String, Object>> findTopSellingCategories(@Param("tenantId") Long tenantId);

        @Query(value = "SELECT u.name as employeeName, COUNT(o.id) as orderCount " +
                        "FROM orders o " +
                        "JOIN users u ON o.internal_employee_user_id = u.id " +
                        "WHERE (:tenantId IS NULL OR o.tenant_id = :tenantId) " +
                        "AND o.status = 'PAID' " +
                        "GROUP BY u.id, u.name " +
                        "ORDER BY orderCount DESC " +
                        "LIMIT 5", nativeQuery = true)
        List<Map<String, Object>> findTopInternalPartners(@Param("tenantId") Long tenantId);

        @Query(value = "SELECT ep.name as partnerName, COUNT(o.id) as orderCount " +
                        "FROM orders o " +
                        "JOIN external_partners ep ON o.external_delivery_partner_id = ep.id " +
                        "WHERE (:tenantId IS NULL OR o.tenant_id = :tenantId) " +
                        "AND o.status = 'PAID' " +
                        "GROUP BY ep.id, ep.name " +
                        "ORDER BY orderCount DESC " +
                        "LIMIT 5", nativeQuery = true)
        List<Map<String, Object>> findTopExternalPartners(@Param("tenantId") Long tenantId);

        @Query(value = "SELECT CAST(EXTRACT(MONTH FROM o.order_time) AS INTEGER) as month, " +
                        "SUM(o.net_amount) as totalNet, " +
                        "SUM(COALESCE(o.cgst_amount,0) + COALESCE(o.sgst_amount,0)) as totalTax, " +
                        "SUM(COALESCE(o.discount_amount,0)) as totalDiscount " +
                        "FROM orders o " +
                        "WHERE (:tenantId IS NULL OR o.tenant_id = :tenantId) " +
                        "AND CAST(EXTRACT(YEAR FROM o.order_time) AS INTEGER) = :year " +
                        "AND o.status = 'PAID' " +
                        "GROUP BY CAST(EXTRACT(MONTH FROM o.order_time) AS INTEGER) " +
                        "ORDER BY month", nativeQuery = true)
        List<Map<String, Object>> findMonthlyStats(@Param("tenantId") Long tenantId, @Param("year") int year);
}
