package com.posapp.service;

import com.posapp.entity.Tenant;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.TenantListProjection;
import com.posapp.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class TenantService {

    private final TenantRepository tenantRepository;

    @Transactional
    public Tenant createTenant(String name, String address, String contactNumber, String email,
            String trnNumber, BigDecimal cgst, BigDecimal sgst, String currency, MultipartFile logo)
            throws IOException {

        if (tenantRepository.existsByName(name)) {
            throw new IllegalArgumentException("Tenant name already exists");
        }
        if (tenantRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Tenant email already exists");
        }

        Tenant tenant = Tenant.builder()
                .name(name)
                .address(address)
                .contactNumber(contactNumber)
                .email(email)
                .trnNumber(trnNumber)
                .cgstPercent(cgst)
                .sgstPercent(sgst)
                .currency(currency != null && !currency.isEmpty() ? currency : "INR")
                .active(true)
                .build();

        if (logo != null && !logo.isEmpty()) {
            String filePath = saveFile(logo, "logos");
            tenant.setLogo(filePath);
        }

        return tenantRepository.save(tenant);
    }

    @Transactional
    public Tenant updateTenant(Long id, String name, String address, String contactNumber, String email,
            String trnNumber, BigDecimal cgst, BigDecimal sgst, String currency, MultipartFile logo)
            throws IOException {

        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        if (!tenant.getName().equals(name) && tenantRepository.existsByName(name)) {
            throw new IllegalArgumentException("Tenant name already exists");
        }

        tenant.setName(name);
        tenant.setAddress(address);
        tenant.setContactNumber(contactNumber);

        // If email changed check uniqueness
        if (!tenant.getEmail().equals(email) && tenantRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already exists");
        }
        tenant.setEmail(email);
        tenant.setTrnNumber(trnNumber);
        tenant.setCgstPercent(cgst);
        tenant.setSgstPercent(sgst);
        tenant.setCurrency(currency != null && !currency.isEmpty() ? currency : "INR");

        if (logo != null && !logo.isEmpty()) {
            String filePath = saveFile(logo, "logos");
            tenant.setLogo(filePath);
        }

        return tenantRepository.save(tenant);
    }

    @Transactional
    public Tenant updateSettings(Long id, String address, String contactNumber, String email,
            String trnNumber, BigDecimal cgst, BigDecimal sgst, MultipartFile logo) throws IOException {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

        // Cannot update Name
        tenant.setAddress(address);
        tenant.setContactNumber(contactNumber);
        if (!tenant.getEmail().equals(email) && tenantRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already exists");
        }
        tenant.setEmail(email);
        tenant.setTrnNumber(trnNumber);
        tenant.setCgstPercent(cgst);
        tenant.setSgstPercent(sgst);

        if (logo != null && !logo.isEmpty()) {
            String filePath = saveFile(logo, "logos");
            tenant.setLogo(filePath);
        }

        return tenantRepository.save(tenant);
    }

    public Tenant getTenant(Long id) {
        return tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));
    }

    public List<TenantListProjection> getAllTenants() {
        return tenantRepository.findAllProjected();
    }

    public Page<Tenant> searchTenants(String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Specification<Tenant> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isEmpty()) {
                String searchPattern = "%" + search.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), searchPattern),
                        cb.like(cb.lower(root.get("email")), searchPattern),
                        cb.like(cb.lower(root.get("contactNumber")), searchPattern)));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return tenantRepository.findAll(spec, pageable);
    }

    public String getLogoPath(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));
        return tenant.getLogo();
    }

    private String saveFile(MultipartFile file, String directory) throws IOException {
        String uploadDir = "uploads/" + directory;
        Path uploadPath = Paths.get(uploadDir);

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        return directory + "/" + filename;
    }

    public java.util.Map<String, Long> getStats() {
        long total = tenantRepository.count();
        long active = tenantRepository.countByActiveTrue();
        return java.util.Map.of("totalTenants", total, "activeTenants", active);
    }
}
