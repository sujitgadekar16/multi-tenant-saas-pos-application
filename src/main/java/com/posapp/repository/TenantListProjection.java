package com.posapp.repository;

public interface TenantListProjection {
    Long getId();

    String getName();

    String getEmail();

    String getContactNumber();

    Boolean getActive();

    String getAddress();
}
