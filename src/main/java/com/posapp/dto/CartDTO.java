package com.posapp.dto;

import com.posapp.enums.CartType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartDTO {
    private Long id;
    private Long tenantId;
    private String tenantName;
    private CartType cartType;
    private Long tableId;
    private String tableName;
    private Long internalEmployeeUserId;
    private String internalEmployeeName;
    private Long externalDeliveryPartnerId;
    private String externalDeliveryPartnerName;
    private String customerName;
    private String customerPhone;
    private String customerAddress;
    private Long paymentMethodId;
    private String paymentMethodName;
    private Double discountAmount;
    private Double deliveryCharge;
    private Double subTotal;
    private Double cgstAmount;
    private Double sgstAmount;
    private Double netAmount;
    private Integer totalItems;
    private Boolean isOpen;
    private String createdAt;
    private String createdByName;
    private String updatedAt;
    private String updatedByName;
}
