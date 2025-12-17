package com.posapp.repository;

import com.posapp.entity.ExternalPartner;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public interface ExternalPartnerRepository extends JpaRepository<ExternalPartner, Long> {

    @Query(value = """
            SELECT ep.id, ep.tenant_id as tenantId, ep.name, ep.active,
                   ep.extra_charge_per_order as extraChargePerOrder,
                   ep.is_extra_charge_in_percentage as isExtraChargeInPercentage,
                   ep.created_at as createdAt, ep.updated_at as updatedAt,
                   ep.created_by_user_id as createdByUserId, ep.updated_by_user_id as updatedByUserId,
                   ten.name as tenantName,
                   cu.name as createdByName,
                   uu.name as updatedByName
            FROM external_partners ep
            LEFT JOIN tenants ten ON ep.tenant_id = ten.id
            LEFT JOIN users cu ON ep.created_by_user_id = cu.id
            LEFT JOIN users uu ON ep.updated_by_user_id = uu.id
            WHERE (:tenantId IS NULL OR ep.tenant_id = :tenantId)
              AND (:search IS NULL OR LOWER(ep.name) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY ep.created_at DESC
            """, nativeQuery = true)
    Page<Map<String, Object>> searchExternalPartners(
            @Param("tenantId") Long tenantId,
            @Param("search") String search,
            Pageable pageable);

    boolean existsByTenantIdAndName(Long tenantId, String name);
}
