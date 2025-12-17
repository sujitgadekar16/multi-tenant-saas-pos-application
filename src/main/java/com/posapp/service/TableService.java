package com.posapp.service;

import com.posapp.dto.TableDTO;
import com.posapp.entity.TableEntity;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.TableRepository;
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
public class TableService {

    private final TableRepository tableRepository;

    @Transactional
    public TableEntity createTable(TableDTO dto) {
        if (tableRepository.existsByTenantIdAndName(dto.getTenantId(), dto.getName())) {
            throw new IllegalArgumentException("Table name already exists for this tenant");
        }

        TableEntity table = TableEntity.builder()
                .tenantId(dto.getTenantId())
                .name(dto.getName())
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();

        return tableRepository.save(table);
    }

    @Transactional
    public TableEntity updateTable(Long id, TableDTO dto) {
        TableEntity table = tableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Table not found"));

        if (!table.getName().equals(dto.getName()) &&
                tableRepository.existsByTenantIdAndName(dto.getTenantId(), dto.getName())) {
            throw new IllegalArgumentException("Table name already exists for this tenant");
        }

        table.setName(dto.getName());
        table.setActive(dto.getActive());

        return tableRepository.save(table);
    }

    public TableEntity getTable(Long id) {
        return tableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Table not found"));
    }

    public Page<TableDTO> searchTables(Long tenantId, String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Map<String, Object>> results = tableRepository.searchTables(tenantId, search, pageable);

        List<TableDTO> dtos = results.getContent().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());

        return new PageImpl<>(dtos, pageable, results.getTotalElements());
    }

    @Transactional
    public void deleteTable(Long id) {
        if (!tableRepository.existsById(id)) {
            throw new ResourceNotFoundException("Table not found");
        }
        tableRepository.deleteById(id);
    }

    private TableDTO mapToDTO(Map<String, Object> row) {
        return TableDTO.builder()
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
