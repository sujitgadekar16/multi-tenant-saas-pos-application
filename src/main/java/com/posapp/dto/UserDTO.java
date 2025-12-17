package com.posapp.dto;

import com.posapp.entity.UserType;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private UserType userType;
    private Long tenantId;
    private Boolean active;

    // Optional password field for creation
    private String password;

    private String tenantName;
}
