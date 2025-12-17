package com.posapp.controller;

import com.posapp.dto.CategoryDTO;
import com.posapp.entity.Category;
import com.posapp.service.CategoryService;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> createCategory(@RequestBody CategoryDTO dto) {
        try {
            // Set tenantId based on user role
            if (SecurityUtils.hasRole("COMPANY_ADMIN")) {
                dto.setTenantId(SecurityUtils.getCurrentTenantId());
            }

            Category category = categoryService.createCategory(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(mapToDTO(category));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> updateCategory(@PathVariable Long id, @RequestBody CategoryDTO dto) {
        try {
            Category category = categoryService.getCategory(id);

            // Authorization check
            if (SecurityUtils.hasRole("COMPANY_ADMIN") &&
                    !category.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }

            Category updated = categoryService.updateCategory(id, dto);
            return ResponseEntity.ok(mapToDTO(updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> listCategories(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        // Filter by tenant based on role
        if (!SecurityUtils.hasRole("SUPER_ADMIN")) {
            tenantId = SecurityUtils.getCurrentTenantId();
        }

        Page<CategoryDTO> categories = categoryService.searchCategories(tenantId, search, page, size);
        return ResponseEntity.ok(categories);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> getCategory(@PathVariable Long id) {
        Category category = categoryService.getCategory(id);

        // Authorization check
        if (!SecurityUtils.hasRole("SUPER_ADMIN") &&
                !category.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        return ResponseEntity.ok(mapToDTO(category));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        Category category = categoryService.getCategory(id);

        // Authorization check
        if (SecurityUtils.hasRole("COMPANY_ADMIN") &&
                !category.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        categoryService.deleteCategory(id);
        return ResponseEntity.ok("Category deleted successfully");
    }

    @GetMapping("/count")
    public ResponseEntity<Long> count(@RequestParam Long tenantId) {
        return ResponseEntity.ok(categoryService.countCategories(tenantId));
    }

    private CategoryDTO mapToDTO(Category category) {
        String tenantName = null;
        if (category.getTenantId() != null) {
            tenantName = categoryService.getTenantName(category.getTenantId());
        }

        return CategoryDTO.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .tenantId(category.getTenantId())
                .tenantName(tenantName)
                .active(category.getActive())
                .build();
    }
}
