package com.posapp.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryDTO {
    private Long id;
    private String name;
    private String description;
    private Long tenantId;
    private String tenantName;
    private Boolean active;
    private Long productCount; // For listing

    // Audit fields
    private String createdAt;
    private String createdByName;
    private String updatedAt;
    private String updatedByName;
}
