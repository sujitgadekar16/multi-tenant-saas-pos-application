package com.posapp.controller;

import com.posapp.dto.PaymentMethodDTO;
import com.posapp.entity.PaymentMethod;
import com.posapp.service.PaymentMethodService;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payment-methods")
@RequiredArgsConstructor
public class PaymentMethodController {

    private final PaymentMethodService paymentMethodService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> createPaymentMethod(@RequestBody PaymentMethodDTO dto) {
        try {
            // Set tenantId based on user role
            if (SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) {
                dto.setTenantId(SecurityUtils.getCurrentTenantId());
            }

            PaymentMethod paymentMethod = paymentMethodService.createPaymentMethod(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(mapToDTO(paymentMethod));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> updatePaymentMethod(@PathVariable Long id, @RequestBody PaymentMethodDTO dto) {
        try {
            PaymentMethod paymentMethod = paymentMethodService.getPaymentMethod(id);

            // Authorization check
            if ((SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) &&
                    !paymentMethod.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }

            PaymentMethod updated = paymentMethodService.updatePaymentMethod(id, dto);
            return ResponseEntity.ok(mapToDTO(updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Page<PaymentMethodDTO>> listPaymentMethods(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        // Filter by tenant based on role
        if (!SecurityUtils.hasRole("SUPER_ADMIN")) {
            tenantId = SecurityUtils.getCurrentTenantId();
        }

        Page<PaymentMethodDTO> paymentMethods = paymentMethodService.searchPaymentMethods(tenantId, search, page, size);
        return ResponseEntity.ok(paymentMethods);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> getPaymentMethod(@PathVariable Long id) {
        PaymentMethod paymentMethod = paymentMethodService.getPaymentMethod(id);

        // Authorization check
        if (!SecurityUtils.hasRole("SUPER_ADMIN") &&
                !paymentMethod.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        return ResponseEntity.ok(mapToDTO(paymentMethod));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> deletePaymentMethod(@PathVariable Long id) {
        PaymentMethod paymentMethod = paymentMethodService.getPaymentMethod(id);

        // Authorization check
        if ((SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) &&
                !paymentMethod.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        paymentMethodService.deletePaymentMethod(id);
        return ResponseEntity.ok("Payment method deleted successfully");
    }

    private PaymentMethodDTO mapToDTO(PaymentMethod paymentMethod) {
        return PaymentMethodDTO.builder()
                .id(paymentMethod.getId())
                .tenantId(paymentMethod.getTenantId())
                .name(paymentMethod.getName())
                .active(paymentMethod.getActive())
                .build();
    }
}
