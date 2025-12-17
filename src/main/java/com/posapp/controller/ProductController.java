package com.posapp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.posapp.dto.ProductDTO;
import com.posapp.entity.Product;
import com.posapp.service.ProductService;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final ObjectMapper objectMapper;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> createProduct(
            @RequestParam("product") String productJson,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        try {
            ProductDTO dto = objectMapper.readValue(productJson, ProductDTO.class);

            // Set tenantId based on user role
            if (SecurityUtils.hasRole("COMPANY_ADMIN")) {
                dto.setTenantId(SecurityUtils.getCurrentTenantId());
            }

            Product product = productService.createProduct(dto, image);
            return ResponseEntity.status(HttpStatus.CREATED).body(mapToDTO(product));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to upload image");
        }
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> updateProduct(
            @PathVariable Long id,
            @RequestParam("product") String productJson,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        try {
            ProductDTO dto = objectMapper.readValue(productJson, ProductDTO.class);
            Product product = productService.getProduct(id);

            // Authorization check
            if (SecurityUtils.hasRole("COMPANY_ADMIN") &&
                    !product.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }

            Product updated = productService.updateProduct(id, dto, image);
            return ResponseEntity.ok(mapToDTO(updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to upload image");
        }
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> listProducts(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        // Filter by tenant based on role
        if (!SecurityUtils.hasRole("SUPER_ADMIN")) {
            tenantId = SecurityUtils.getCurrentTenantId();
        }

        Page<ProductDTO> products = productService.searchProducts(tenantId, categoryId, search, page, size);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> getProduct(@PathVariable Long id) {
        Product product = productService.getProduct(id);

        // Authorization check
        if (!SecurityUtils.hasRole("SUPER_ADMIN") &&
                !product.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        return ResponseEntity.ok(mapToDTO(product));
    }

    @GetMapping("/{id}/image")
    public ResponseEntity<?> getProductImage(@PathVariable Long id) throws IOException {
        String filePath = productService.getProductImagePath(id);
        if (filePath == null)
            return ResponseEntity.notFound().build();

        Path path = Paths.get("uploads/" + filePath);
        if (!Files.exists(path))
            return ResponseEntity.notFound().build();

        byte[] imageBytes = Files.readAllBytes(path);
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(imageBytes);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'EMPLOYEE')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        Product product = productService.getProduct(id);

        // Authorization check
        if (SecurityUtils.hasRole("COMPANY_ADMIN") &&
                !product.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        productService.deleteProduct(id);
        return ResponseEntity.ok("Product deleted successfully");
    }

    @GetMapping("/count")
    public ResponseEntity<Long> count(@RequestParam Long tenantId) {
        return ResponseEntity.ok(productService.countProducts(tenantId));
    }

    private ProductDTO mapToDTO(Product product) {
        return ProductDTO.builder()
                .id(product.getId())
                .categoryId(product.getCategoryId())
                .name(product.getName())
                .description(product.getDescription())
                .purchasePrice(product.getPurchasePrice())
                .sellingPrice(product.getSellingPrice())
                .margin(product.getSellingPrice() - product.getPurchasePrice())
                .tenantId(product.getTenantId())
                .productImage(product.getProductImage())
                .isActive(product.getIsActive())
                .build();
    }
}
