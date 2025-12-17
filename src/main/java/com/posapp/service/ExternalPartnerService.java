package com.posapp.service;

import com.posapp.dto.ExternalPartnerDTO;
import com.posapp.entity.ExternalPartner;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.ExternalPartnerRepository;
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
public class ExternalPartnerService {

    private final ExternalPartnerRepository externalPartnerRepository;

    @Transactional
    public ExternalPartner createExternalPartner(ExternalPartnerDTO dto) {
        if (externalPartnerRepository.existsByTenantIdAndName(dto.getTenantId(), dto.getName())) {
            throw new IllegalArgumentException("External partner name already exists for this tenant");
        }

        ExternalPartner partner = ExternalPartner.builder()
                .tenantId(dto.getTenantId())
                .name(dto.getName())
                .extraChargePerOrder(dto.getExtraChargePerOrder() != null ? dto.getExtraChargePerOrder() : 0.0)
                .isExtraChargeInPercentage(
                        dto.getIsExtraChargeInPercentage() != null ? dto.getIsExtraChargeInPercentage() : false)
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();

        return externalPartnerRepository.save(partner);
    }

    @Transactional
    public ExternalPartner updateExternalPartner(Long id, ExternalPartnerDTO dto) {
        ExternalPartner partner = externalPartnerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("External partner not found"));

        if (!partner.getName().equals(dto.getName()) &&
                externalPartnerRepository.existsByTenantIdAndName(dto.getTenantId(), dto.getName())) {
            throw new IllegalArgumentException("External partner name already exists for this tenant");
        }

        partner.setName(dto.getName());
        partner.setExtraChargePerOrder(dto.getExtraChargePerOrder());
        partner.setIsExtraChargeInPercentage(dto.getIsExtraChargeInPercentage());
        partner.setActive(dto.getActive());

        return externalPartnerRepository.save(partner);
    }

    public ExternalPartner getExternalPartner(Long id) {
        return externalPartnerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("External partner not found"));
    }

    public Page<ExternalPartnerDTO> searchExternalPartners(Long tenantId, String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Map<String, Object>> results = externalPartnerRepository.searchExternalPartners(tenantId, search,
                pageable);

        List<ExternalPartnerDTO> dtos = results.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtos, pageable, results.getTotalElements());
    }

    @Transactional
    public void deleteExternalPartner(Long id) {
        if (!externalPartnerRepository.existsById(id)) {
            throw new ResourceNotFoundException("External partner not found");
        }
        externalPartnerRepository.deleteById(id);
    }

    private ExternalPartnerDTO mapToDTO(Map<String, Object> row) {
        return ExternalPartnerDTO.builder()
                .id(((Number) row.get("id")).longValue())
                .tenantId(row.get("tenantId") != null ? ((Number) row.get("tenantId")).longValue() : null)
                .tenantName((String) row.get("tenantName"))
                .name((String) row.get("name"))
                .extraChargePerOrder(
                        row.get("extraChargePerOrder") != null ? ((Number) row.get("extraChargePerOrder")).doubleValue()
                                : 0.0)
                .isExtraChargeInPercentage((Boolean) row.get("isExtraChargeInPercentage"))
                .active((Boolean) row.get("active"))
                .createdAt(row.get("createdAt") != null ? row.get("createdAt").toString() : null)
                .createdByName((String) row.get("createdByName"))
                .updatedAt(row.get("updatedAt") != null ? row.get("updatedAt").toString() : null)
                .updatedByName((String) row.get("updatedByName"))
                .build();
    }
}
