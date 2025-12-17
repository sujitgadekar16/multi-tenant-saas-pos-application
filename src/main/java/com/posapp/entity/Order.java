package com.posapp.entity;

import com.posapp.enums.CartType;
import com.posapp.enums.OrderStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Enumerated(EnumType.STRING)
    @Column(name = "cart_type", length = 50)
    private CartType cartType;

    @Column(name = "table_id")
    private Long tableId;

    @Column(name = "internal_employee_user_id")
    private Long internalEmployeeUserId;

    @Column(name = "external_delivery_partner_id")
    private Long externalDeliveryPartnerId;

    @Column(name = "customer_name", length = 200)
    private String customerName;

    @Column(name = "customer_phone", length = 20)
    private String customerPhone;

    @Column(name = "customer_address", length = 500)
    private String customerAddress;

    @Column(name = "payment_method_id")
    private Long paymentMethodId;

    @Column(name = "discount_amount")
    @Builder.Default
    private Double discountAmount = 0.0;

    @Column(name = "delivery_charge")
    @Builder.Default
    private Double deliveryCharge = 0.0;

    @Column(name = "sub_total")
    @Builder.Default
    private Double subTotal = 0.0;

    @Column(name = "cgst_amount")
    @Builder.Default
    private Double cgstAmount = 0.0;

    @Column(name = "sgst_amount")
    @Builder.Default
    private Double sgstAmount = 0.0;

    @Column(name = "net_amount")
    @Builder.Default
    private Double netAmount = 0.0;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    @Builder.Default
    private OrderStatus status = OrderStatus.PLACED;

    @Column(name = "order_number", unique = true, nullable = false, length = 50)
    private String orderNumber;

    @Column(name = "order_time", nullable = false)
    private LocalDateTime orderTime;

    // Audit fields
    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @CreatedBy
    @Column(name = "created_by_user_id", updatable = false)
    private Long createdByUserId;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @LastModifiedBy
    @Column(name = "updated_by_user_id")
    private Long updatedByUserId;
}
