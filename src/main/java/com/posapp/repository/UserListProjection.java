package com.posapp.repository;

public interface UserListProjection {
    Long getId();

    String getName();

    String getEmail();

    String getPhone();

    String getUserType();

    Long getTenantId();

    String getTenantName();

    Boolean getActive();
}
