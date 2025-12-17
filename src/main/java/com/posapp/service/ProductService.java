package com.posapp.service;

import com.posapp.dto.ProductDTO;
import com.posapp.entity.Product;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.ProductRepository;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    @Transactional
    public Product createProduct(ProductDTO dto, MultipartFile image) throws IOException {
        // Check for duplicate name within tenant
        if (productRepository.existsByNameAndTenantId(dto.getName(), dto.getTenantId())) {
            throw new IllegalArgumentException("Product name already exists for this tenant");
        }

        Product product = Product.builder()
                .categoryId(dto.getCategoryId())
                .name(dto.getName())
                .description(dto.getDescription())
                .purchasePrice(dto.getPurchasePrice())
                .sellingPrice(dto.getSellingPrice())
                .tenantId(dto.getTenantId())
                .isActive(true)
                .createdByUserId(SecurityUtils.getCurrentUserId())
                .build();

        if (image != null && !image.isEmpty()) {
            String filePath = saveFile(image, "product-images");
            product.setProductImage(filePath);
        }

        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, ProductDTO dto, MultipartFile image) throws IOException {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        // Check for duplicate name (excluding current product)
        if (!product.getName().equals(dto.getName()) &&
                productRepository.existsByNameAndTenantId(dto.getName(), product.getTenantId())) {
            throw new IllegalArgumentException("Product name already exists for this tenant");
        }

        product.setCategoryId(dto.getCategoryId());
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setPurchasePrice(dto.getPurchasePrice());
        product.setSellingPrice(dto.getSellingPrice());
        product.setIsActive(dto.getIsActive());
        product.setUpdatedByUserId(SecurityUtils.getCurrentUserId());

        if (image != null && !image.isEmpty()) {
            String filePath = saveFile(image, "product-images");
            product.setProductImage(filePath);
        }

        return productRepository.save(product);
    }

    public Product getProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    public Page<ProductDTO> searchProducts(Long tenantId, Long categoryId, String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Map<String, Object>> results = productRepository.searchProductsWithDetails(
                tenantId, categoryId, search, pageable);

        return results.map(this::mapToDTO);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProduct(id);
        productRepository.delete(product);
    }

    public String getProductImagePath(Long id) {
        Product product = getProduct(id);
        return product.getProductImage();
    }

    private ProductDTO mapToDTO(Map<String, Object> row) {
        return ProductDTO.builder()
                .id(((Number) row.get("id")).longValue())
                .categoryId(row.get("categoryid") != null ? ((Number) row.get("categoryid")).longValue() : null)
                .categoryName((String) row.get("categoryname"))
                .name((String) row.get("name"))
                .description((String) row.get("description"))
                .purchasePrice(
                        row.get("purchaseprice") != null ? ((Number) row.get("purchaseprice")).doubleValue() : 0.0)
                .sellingPrice(row.get("sellingprice") != null ? ((Number) row.get("sellingprice")).doubleValue() : 0.0)
                .margin(row.get("margin") != null ? ((Number) row.get("margin")).doubleValue() : 0.0)
                .tenantId(((Number) row.get("tenantid")).longValue())
                .tenantName((String) row.get("tenantname"))
                .productImage((String) row.get("productimage"))
                .isActive((Boolean) row.get("isactive"))
                .createdAt(row.get("createdat") != null ? row.get("createdat").toString() : null)
                .createdByName((String) row.get("createdbyname"))
                .updatedAt(row.get("updatedat") != null ? row.get("updatedat").toString() : null)
                .updatedByName((String) row.get("updatedbyname"))
                .build();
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

    public long countProducts(Long tenantId) {
        return productRepository.countByTenantId(tenantId);
    }
}
