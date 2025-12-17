package com.posapp.service;

import com.posapp.dto.CategoryDTO;
import com.posapp.entity.Category;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.CategoryRepository;
import com.posapp.repository.TenantRepository;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigInteger;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final TenantRepository tenantRepository;

    @Transactional
    public Category createCategory(CategoryDTO dto) {
        // Check for duplicate name within tenant
        if (categoryRepository.existsByNameAndTenantId(dto.getName(), dto.getTenantId())) {
            throw new IllegalArgumentException("Category name already exists for this tenant");
        }

        Category category = Category.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .tenantId(dto.getTenantId())
                .active(true)
                .createdByUserId(SecurityUtils.getCurrentUserId())
                .build();

        return categoryRepository.save(category);
    }

    @Transactional
    public Category updateCategory(Long id, CategoryDTO dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        // Check for duplicate name (excluding current category)
        if (!category.getName().equals(dto.getName()) &&
                categoryRepository.existsByNameAndTenantId(dto.getName(), category.getTenantId())) {
            throw new IllegalArgumentException("Category name already exists for this tenant");
        }

        category.setName(dto.getName());
        category.setDescription(dto.getDescription());
        category.setActive(dto.getActive());
        category.setUpdatedByUserId(SecurityUtils.getCurrentUserId());

        return categoryRepository.save(category);
    }

    public Category getCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    public Page<CategoryDTO> searchCategories(Long tenantId, String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Map<String, Object>> results = categoryRepository.searchCategoriesWithProductCount(
                tenantId, search, pageable);

        return results.map(this::mapToDTO);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = getCategory(id);
        categoryRepository.delete(category);
    }

    private CategoryDTO mapToDTO(Map<String, Object> row) {
        return CategoryDTO.builder()
                .id(((Number) row.get("id")).longValue())
                .name((String) row.get("name"))
                .description((String) row.get("description"))
                .tenantId(((Number) row.get("tenantid")).longValue())
                .tenantName((String) row.get("tenantname"))
                .active((Boolean) row.get("active"))
                .productCount(row.get("productcount") != null ? ((Number) row.get("productcount")).longValue() : 0L)
                .createdAt(row.get("createdat") != null ? row.get("createdat").toString() : null)
                .createdByName((String) row.get("createdbyname"))
                .updatedAt(row.get("updatedat") != null ? row.get("updatedat").toString() : null)
                .updatedByName((String) row.get("updatedbyname"))
                .build();
    }

    public String getTenantName(Long tenantId) {
        return tenantRepository.findById(tenantId)
                .map(tenant -> tenant.getName())
                .orElse(null);
    }

    public long countCategories(Long tenantId) {
        return categoryRepository.countByTenantId(tenantId);
    }
}
