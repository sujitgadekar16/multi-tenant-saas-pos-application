package com.posapp.repository;

import com.posapp.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

        @Query(value = "SELECT c.id, c.name, c.description, c.tenant_id as tenantId, " +
                        "t.name as tenantName, c.active, " +
                        "COUNT(p.id) as productCount, " +
                        "c.created_at as createdAt, cu.name as createdByName, " +
                        "c.updated_at as updatedAt, uu.name as updatedByName " +
                        "FROM categories c " +
                        "LEFT JOIN tenants t ON c.tenant_id = t.id " +
                        "LEFT JOIN products p ON c.id = p.category_id AND p.is_active = true " +
                        "LEFT JOIN users cu ON c.created_by_user_id = cu.id " +
                        "LEFT JOIN users uu ON c.updated_by_user_id = uu.id " +
                        "WHERE (:tenantId IS NULL OR c.tenant_id = :tenantId) " +
                        "AND (:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
                        "     OR LOWER(c.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
                        "GROUP BY c.id, c.name, c.description, c.tenant_id, t.name, c.active, " +
                        "         c.created_at, cu.name, c.updated_at, uu.name " +
                        "ORDER BY c.created_at DESC", countQuery = "SELECT COUNT(DISTINCT c.id) FROM categories c " +
                                        "WHERE (:tenantId IS NULL OR c.tenant_id = :tenantId) " +
                                        "AND (:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
                                        "     OR LOWER(c.description) LIKE LOWER(CONCAT('%', :search, '%')))", nativeQuery = true)
        Page<Map<String, Object>> searchCategoriesWithProductCount(
                        @Param("tenantId") Long tenantId,
                        @Param("search") String search,
                        Pageable pageable);

        boolean existsByNameAndTenantId(String name, Long tenantId);

        List<Category> findByTenantIdAndActiveTrue(Long tenantId);

        long countByTenantId(Long tenantId);
}
