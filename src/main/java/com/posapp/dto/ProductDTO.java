package com.posapp.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    private Long id;
    private Long categoryId;
    private String categoryName; // For display
    private String name;
    private String description;
    private Double purchasePrice;
    private Double sellingPrice;
    private Double margin; // Calculated: sellingPrice - purchasePrice
    private Long tenantId;
    private String tenantName;
    private String productImage;
    private Boolean isActive;

    // Audit fields
    private String createdAt;
    private String createdByName;
    private String updatedAt;
    private String updatedByName;
}
