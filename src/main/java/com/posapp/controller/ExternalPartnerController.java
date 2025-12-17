package com.posapp.controller;

import com.posapp.dto.ExternalPartnerDTO;
import com.posapp.entity.ExternalPartner;
import com.posapp.service.ExternalPartnerService;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/external-partners")
@RequiredArgsConstructor
public class ExternalPartnerController {

    private final ExternalPartnerService externalPartnerService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> createExternalPartner(@RequestBody ExternalPartnerDTO dto) {
        try {
            // Set tenantId based on user role
            if (SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) {
                dto.setTenantId(SecurityUtils.getCurrentTenantId());
            }

            ExternalPartner partner = externalPartnerService.createExternalPartner(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(mapToDTO(partner));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> updateExternalPartner(@PathVariable Long id, @RequestBody ExternalPartnerDTO dto) {
        try {
            ExternalPartner partner = externalPartnerService.getExternalPartner(id);

            // Authorization check
            if ((SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) &&
                    !partner.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }

            ExternalPartner updated = externalPartnerService.updateExternalPartner(id, dto);
            return ResponseEntity.ok(mapToDTO(updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Page<ExternalPartnerDTO>> listExternalPartners(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        // Filter by tenant based on role
        if (!SecurityUtils.hasRole("SUPER_ADMIN")) {
            tenantId = SecurityUtils.getCurrentTenantId();
        }

        Page<ExternalPartnerDTO> partners = externalPartnerService.searchExternalPartners(tenantId, search, page, size);
        return ResponseEntity.ok(partners);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> getExternalPartner(@PathVariable Long id) {
        ExternalPartner partner = externalPartnerService.getExternalPartner(id);

        // Authorization check
        if (!SecurityUtils.hasRole("SUPER_ADMIN") &&
                !partner.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        return ResponseEntity.ok(mapToDTO(partner));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> deleteExternalPartner(@PathVariable Long id) {
        ExternalPartner partner = externalPartnerService.getExternalPartner(id);

        // Authorization check
        if ((SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) &&
                !partner.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        externalPartnerService.deleteExternalPartner(id);
        return ResponseEntity.ok("External partner deleted successfully");
    }

    private ExternalPartnerDTO mapToDTO(ExternalPartner partner) {
        return ExternalPartnerDTO.builder()
                .id(partner.getId())
                .tenantId(partner.getTenantId())
                .name(partner.getName())
                .extraChargePerOrder(partner.getExtraChargePerOrder())
                .isExtraChargeInPercentage(partner.getIsExtraChargeInPercentage())
                .active(partner.getActive())
                .build();
    }
}
