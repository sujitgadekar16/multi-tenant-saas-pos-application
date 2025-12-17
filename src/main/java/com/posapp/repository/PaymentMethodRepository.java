package com.posapp.repository;

import com.posapp.entity.PaymentMethod;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public interface PaymentMethodRepository extends JpaRepository<PaymentMethod, Long> {

    @Query(value = """
            SELECT pm.id, pm.tenant_id as tenantId, pm.name, pm.active,
                   pm.created_at as createdAt, pm.updated_at as updatedAt,
                   pm.created_by_user_id as createdByUserId, pm.updated_by_user_id as updatedByUserId,
                   ten.name as tenantName,
                   cu.name as createdByName,
                   uu.name as updatedByName
            FROM payment_methods pm
            LEFT JOIN tenants ten ON pm.tenant_id = ten.id
            LEFT JOIN users cu ON pm.created_by_user_id = cu.id
            LEFT JOIN users uu ON pm.updated_by_user_id = uu.id
            WHERE (:tenantId IS NULL OR pm.tenant_id = :tenantId)
              AND (:search IS NULL OR LOWER(pm.name) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY pm.created_at DESC
            """, nativeQuery = true)
    Page<Map<String, Object>> searchPaymentMethods(
            @Param("tenantId") Long tenantId,
            @Param("search") String search,
            Pageable pageable);

    boolean existsByTenantIdAndName(Long tenantId, String name);
}
