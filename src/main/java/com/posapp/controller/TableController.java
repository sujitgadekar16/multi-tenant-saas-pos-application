package com.posapp.controller;

import com.posapp.dto.TableDTO;
import com.posapp.entity.TableEntity;
import com.posapp.service.TableService;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tables")
@RequiredArgsConstructor
public class TableController {

    private final TableService tableService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> createTable(@RequestBody TableDTO dto) {
        try {
            // Set tenantId based on user role
            if (SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) {
                dto.setTenantId(SecurityUtils.getCurrentTenantId());
            }

            TableEntity table = tableService.createTable(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(mapToDTO(table));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> updateTable(@PathVariable Long id, @RequestBody TableDTO dto) {
        try {
            TableEntity table = tableService.getTable(id);

            // Authorization check
            if ((SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) &&
                    !table.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }

            TableEntity updated = tableService.updateTable(id, dto);
            return ResponseEntity.ok(mapToDTO(updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Page<TableDTO>> listTables(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        // Filter by tenant based on role
        if (!SecurityUtils.hasRole("SUPER_ADMIN")) {
            tenantId = SecurityUtils.getCurrentTenantId();
        }

        Page<TableDTO> tables = tableService.searchTables(tenantId, search, page, size);
        return ResponseEntity.ok(tables);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> getTable(@PathVariable Long id) {
        TableEntity table = tableService.getTable(id);

        // Authorization check
        if (!SecurityUtils.hasRole("SUPER_ADMIN") &&
                !table.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        return ResponseEntity.ok(mapToDTO(table));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> deleteTable(@PathVariable Long id) {
        TableEntity table = tableService.getTable(id);

        // Authorization check
        if ((SecurityUtils.hasRole("COMPANY_ADMIN") || SecurityUtils.hasRole("EMPLOYEE")) &&
                !table.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        tableService.deleteTable(id);
        return ResponseEntity.ok("Table deleted successfully");
    }

    private TableDTO mapToDTO(TableEntity table) {
        return TableDTO.builder()
                .id(table.getId())
                .tenantId(table.getTenantId())
                .name(table.getName())
                .active(table.getActive())
                .build();
    }
}
