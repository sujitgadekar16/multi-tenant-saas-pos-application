package com.posapp.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tenants")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class Tenant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String name;

    private String address;

    @Column(name = "logo")
    private String logo; // Stores file path

    private String contactNumber;

    @Column(unique = true)
    private String email;

    private String trnNumber;

    private BigDecimal cgstPercent;
    private BigDecimal sgstPercent;

    @Column(length = 10)
    @Builder.Default
    private String currency = "INR"; // Default currency

    @Builder.Default
    private Boolean active = true;

    // Audit
    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    private Long createdByUserId;

    private Long updatedByUserId;
}
