package com.posapp.repository;

import com.posapp.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Map;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

        @Query(value = "SELECT p.id, p.category_id as categoryId, c.name as categoryName, " +
                        "p.name, p.description, p.purchase_price as purchasePrice, " +
                        "p.selling_price as sellingPrice, " +
                        "(p.selling_price - p.purchase_price) as margin, " +
                        "p.tenant_id as tenantId, t.name as tenantName, " +
                        "p.product_image as productImage, p.is_active as isActive, " +
                        "p.created_at as createdAt, cu.name as createdByName, " +
                        "p.updated_at as updatedAt, uu.name as updatedByName " +
                        "FROM products p " +
                        "LEFT JOIN categories c ON p.category_id = c.id " +
                        "LEFT JOIN tenants t ON p.tenant_id = t.id " +
                        "LEFT JOIN users cu ON p.created_by_user_id = cu.id " +
                        "LEFT JOIN users uu ON p.updated_by_user_id = uu.id " +
                        "WHERE (:tenantId IS NULL OR p.tenant_id = :tenantId) " +
                        "AND (:categoryId IS NULL OR p.category_id = :categoryId) " +
                        "AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
                        "     OR LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
                        "ORDER BY p.created_at DESC", countQuery = "SELECT COUNT(p.id) FROM products p " +
                                        "WHERE (:tenantId IS NULL OR p.tenant_id = :tenantId) " +
                                        "AND (:categoryId IS NULL OR p.category_id = :categoryId) " +
                                        "AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
                                        "     OR LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%')))", nativeQuery = true)
        Page<Map<String, Object>> searchProductsWithDetails(
                        @Param("tenantId") Long tenantId,
                        @Param("categoryId") Long categoryId,
                        @Param("search") String search,
                        Pageable pageable);

        boolean existsByNameAndTenantId(String name, Long tenantId);

        long countByTenantId(Long tenantId);
}
