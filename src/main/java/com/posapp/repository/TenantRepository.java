package com.posapp.repository;

import com.posapp.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, Long>, JpaSpecificationExecutor<Tenant> {

    boolean existsByEmail(String email);

    boolean existsByName(String name);

    @Query(value = "SELECT id, name, email, contact_number as contactNumber, active, address FROM tenants ORDER BY id DESC", nativeQuery = true)
    List<TenantListProjection> findAllProjected();

    long countByActiveTrue();
}
