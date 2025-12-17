package com.posapp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExternalPartnerDTO {
    private Long id;
    private Long tenantId;
    private String tenantName;
    private String name;
    private Double extraChargePerOrder;
    private Boolean isExtraChargeInPercentage;
    private Boolean active;
    private String createdAt;
    private String createdByName;
    private String updatedAt;
    private String updatedByName;
}
