package com.posapp.controller;

import com.posapp.dto.TenantDTO;
import com.posapp.entity.Tenant;
import com.posapp.service.TenantService;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/tenants")
@RequiredArgsConstructor
public class TenantController {

    private final TenantService tenantService;

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<TenantDTO> createTenant(
            @RequestParam("name") String name,
            @RequestParam(value = "address", required = false) String address,
            @RequestParam(value = "contactNumber", required = false) String contactNumber,
            @RequestParam("email") String email,
            @RequestParam(value = "trnNumber", required = false) String trnNumber,
            @RequestParam(value = "cgstPercent", required = false) BigDecimal cgstPercent,
            @RequestParam(value = "sgstPercent", required = false) BigDecimal sgstPercent,
            @RequestParam(value = "currency", required = false) String currency,
            @RequestParam(value = "logo", required = false) MultipartFile logo) throws IOException {

        Tenant tenant = tenantService.createTenant(name, address, contactNumber, email, trnNumber, cgstPercent,
                sgstPercent, currency, logo);
        return ResponseEntity.ok(mapToDTO(tenant));
    }

    @PutMapping("/{tenantId}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<TenantDTO> updateTenant(
            @PathVariable Long tenantId,
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "address", required = false) String address,
            @RequestParam(value = "contactNumber", required = false) String contactNumber,
            @RequestParam(value = "email", required = false) String email,
            @RequestParam(value = "trnNumber", required = false) String trnNumber,
            @RequestParam(value = "cgstPercent", required = false) BigDecimal cgstPercent,
            @RequestParam(value = "sgstPercent", required = false) BigDecimal sgstPercent,
            @RequestParam(value = "currency", required = false) String currency,
            @RequestParam(value = "logo", required = false) MultipartFile logo) throws IOException {

        // Note: when using multipart, all parts are params. If JSON is sent in body for
        // PUT with file, it's tricky.
        // Usually for file upload, we stick to RequestParams or RequestPart.
        // I will assume RequestParams for simplicity as fields are simple.

        Tenant tenant = tenantService.updateTenant(tenantId, name, address, contactNumber, email, trnNumber,
                cgstPercent, sgstPercent, currency, logo);
        return ResponseEntity.ok(mapToDTO(tenant));
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> getAllTenants(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(tenantService.searchTenants(search, page, size));
    }

    @GetMapping("/{tenantId}")
    public ResponseEntity<?> getTenant(@PathVariable Long tenantId) {
        // Auth Check
        Long currentTenantId = SecurityUtils.getCurrentTenantId();
        boolean isSuperAdmin = SecurityUtils.hasRole("SUPER_ADMIN");

        if (!isSuperAdmin && (currentTenantId == null || !currentTenantId.equals(tenantId))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied");
        }

        Tenant tenant = tenantService.getTenant(tenantId);
        return ResponseEntity.ok(mapToDTO(tenant));
    }

    @PutMapping("/my/settings")
    @PreAuthorize("hasRole('COMPANY_ADMIN')")
    public ResponseEntity<?> updateMySettings(
            @RequestParam(value = "address", required = false) String address,
            @RequestParam(value = "contactNumber", required = false) String contactNumber,
            @RequestParam(value = "email", required = false) String email,
            @RequestParam(value = "trnNumber", required = false) String trnNumber,
            @RequestParam(value = "cgstPercent", required = false) BigDecimal cgstPercent,
            @RequestParam(value = "sgstPercent", required = false) BigDecimal sgstPercent,
            @RequestParam(value = "logo", required = false) MultipartFile logo) throws IOException {

        Long tenantId = SecurityUtils.getCurrentTenantId();
        Tenant tenant = tenantService.updateSettings(tenantId, address, contactNumber, email, trnNumber, cgstPercent,
                sgstPercent, logo);
        return ResponseEntity.ok(mapToDTO(tenant));
    }

    @GetMapping("/my/settings")
    public ResponseEntity<?> getMySettings() {
        Long tenantId = SecurityUtils.getCurrentTenantId();
        if (tenantId == null && SecurityUtils.hasRole("SUPER_ADMIN")) {
            return ResponseEntity.badRequest().body("Super Admin does not have 'my settings', use /{tenantId}");
        }
        Tenant tenant = tenantService.getTenant(tenantId);
        return ResponseEntity.ok(mapToDTO(tenant));
    }

    @GetMapping("/{tenantId}/logo")
    public ResponseEntity<?> getLogo(@PathVariable Long tenantId) throws IOException {
        String filePath = tenantService.getLogoPath(tenantId);
        if (filePath == null)
            return ResponseEntity.notFound().build();

        Path path = Paths.get("uploads/" + filePath);
        if (!Files.exists(path))
            return ResponseEntity.notFound().build();

        byte[] imageBytes = Files.readAllBytes(path);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .body(imageBytes);
    }

    @GetMapping("/current")
    public ResponseEntity<TenantDTO> getCurrentTenant() {
        Long tenantId = SecurityUtils.getCurrentTenantId();
        if (tenantId == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Tenant tenant = tenantService.getTenant(tenantId);
        return ResponseEntity.ok(mapToDTO(tenant));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<java.util.Map<String, Long>> getStats() {
        return ResponseEntity.ok(tenantService.getStats());
    }

    private TenantDTO mapToDTO(Tenant tenant) {
        return TenantDTO.builder()
                .id(tenant.getId())
                .name(tenant.getName())
                .address(tenant.getAddress())
                .contactNumber(tenant.getContactNumber())
                .email(tenant.getEmail())
                .trnNumber(tenant.getTrnNumber())
                .cgstPercent(tenant.getCgstPercent())
                .sgstPercent(tenant.getSgstPercent())
                .currency(tenant.getCurrency())
                .active(tenant.getActive())
                .build();
    }
}
