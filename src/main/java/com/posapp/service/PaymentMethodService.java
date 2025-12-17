package com.posapp.service;

import com.posapp.dto.PaymentMethodDTO;
import com.posapp.entity.PaymentMethod;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.PaymentMethodRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentMethodService {

    private final PaymentMethodRepository paymentMethodRepository;

    @Transactional
    public PaymentMethod createPaymentMethod(PaymentMethodDTO dto) {
        if (paymentMethodRepository.existsByTenantIdAndName(dto.getTenantId(), dto.getName())) {
            throw new IllegalArgumentException("Payment method name already exists for this tenant");
        }

        PaymentMethod paymentMethod = PaymentMethod.builder()
                .tenantId(dto.getTenantId())
                .name(dto.getName())
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();

        return paymentMethodRepository.save(paymentMethod);
    }

    @Transactional
    public PaymentMethod updatePaymentMethod(Long id, PaymentMethodDTO dto) {
        PaymentMethod paymentMethod = paymentMethodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment method not found"));

        if (!paymentMethod.getName().equals(dto.getName()) &&
                paymentMethodRepository.existsByTenantIdAndName(dto.getTenantId(), dto.getName())) {
            throw new IllegalArgumentException("Payment method name already exists for this tenant");
        }

        paymentMethod.setName(dto.getName());
        paymentMethod.setActive(dto.getActive());

        return paymentMethodRepository.save(paymentMethod);
    }

    public PaymentMethod getPaymentMethod(Long id) {
        return paymentMethodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment method not found"));
    }

    public Page<PaymentMethodDTO> searchPaymentMethods(Long tenantId, String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Map<String, Object>> results = paymentMethodRepository.searchPaymentMethods(tenantId, search, pageable);

        List<PaymentMethodDTO> dtos = results.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtos, pageable, results.getTotalElements());
    }

    @Transactional
    public void deletePaymentMethod(Long id) {
        if (!paymentMethodRepository.existsById(id)) {
            throw new ResourceNotFoundException("Payment method not found");
        }
        paymentMethodRepository.deleteById(id);
    }

    private PaymentMethodDTO mapToDTO(Map<String, Object> row) {
        return PaymentMethodDTO.builder()
                .id(((Number) row.get("id")).longValue())
                .tenantId(row.get("tenantId") != null ? ((Number) row.get("tenantId")).longValue() : null)
                .tenantName((String) row.get("tenantName"))
                .name((String) row.get("name"))
                .active((Boolean) row.get("active"))
                .createdAt(row.get("createdAt") != null ? row.get("createdAt").toString() : null)
                .createdByName((String) row.get("createdByName"))
                .updatedAt(row.get("updatedAt") != null ? row.get("updatedAt").toString() : null)
                .updatedByName((String) row.get("updatedByName"))
                .build();
    }
}
