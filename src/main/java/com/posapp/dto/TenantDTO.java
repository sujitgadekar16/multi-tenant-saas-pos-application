package com.posapp.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TenantDTO {
    private Long id;
    private String name;
    private String address;
    private String contactNumber;
    private String email;
    private String trnNumber;
    private BigDecimal cgstPercent;
    private BigDecimal sgstPercent;
    private String currency;
    private Boolean active;

    // We don't send logo bytes here, usually URLs or separate endpoint.
}
