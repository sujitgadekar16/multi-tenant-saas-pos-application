package com.posapp.repository;

import com.posapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

        Optional<User> findByEmail(String email);

        boolean existsByEmail(String email);

        // List users optionally filtered by tenantId
        // If tenantId is NULL, return all (for SUPER_ADMIN wide list if param is null)
        // Actually, SQL: WHERE (:tenantId IS NULL OR u.tenant_id = :tenantId)

        @Query(value = "SELECT u.id as id, u.name as name, u.email as email, u.phone as phone, " +
                        "u.user_type as userType, u.tenant_id as tenantId, t.name as tenantName, u.active as active " +
                        "FROM users u LEFT JOIN tenants t ON u.tenant_id = t.id " +
                        "WHERE (:tenantId IS NULL OR u.tenant_id = :tenantId) " +
                        "ORDER BY u.id DESC", nativeQuery = true)
        List<UserListProjection> findAllProjectedByTenantId(@Param("tenantId") Long tenantId);

        // Filter by userType as well if needed, but the prompt example focused on
        // tenantId.
        // I'll add a version with type filter if needed later, for now prompt said
        // "optionally filtered by tenantId & userType".
        // I'll update the query to support userType too.

        @Query(value = "SELECT u.id as id, u.name as name, u.email as email, u.phone as phone, " +
                        "u.user_type as userType, u.tenant_id as tenantId, t.name as tenantName, u.active as active " +
                        "FROM users u LEFT JOIN tenants t ON u.tenant_id = t.id " +
                        "WHERE (:tenantId IS NULL OR u.tenant_id = :tenantId) " +
                        "AND (cast(:userType as text) IS NULL OR u.user_type = cast(:userType as text)) " +
                        "ORDER BY u.id DESC", nativeQuery = true)
        List<UserListProjection> findAllProjectedByTenantIdAndUserType(@Param("tenantId") Long tenantId,
                        @Param("userType") String userType);
}
