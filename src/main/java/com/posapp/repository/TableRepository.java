package com.posapp.repository;

import com.posapp.entity.TableEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public interface TableRepository extends JpaRepository<TableEntity, Long> {

    @Query(value = """
            SELECT t.id, t.tenant_id as tenantId, t.name, t.active,
                   t.created_at as createdAt, t.updated_at as updatedAt,
                   t.created_by_user_id as createdByUserId, t.updated_by_user_id as updatedByUserId,
                   ten.name as tenantName,
                   cu.name as createdByName,
                   uu.name as updatedByName
            FROM tables t
            LEFT JOIN tenants ten ON t.tenant_id = ten.id
            LEFT JOIN users cu ON t.created_by_user_id = cu.id
            LEFT JOIN users uu ON t.updated_by_user_id = uu.id
            WHERE (:tenantId IS NULL OR t.tenant_id = :tenantId)
              AND (:search IS NULL OR LOWER(t.name) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY t.created_at DESC
            """, nativeQuery = true)
    Page<Map<String, Object>> searchTables(
            @Param("tenantId") Long tenantId,
            @Param("search") String search,
            Pageable pageable);

    boolean existsByTenantIdAndName(Long tenantId, String name);
}
