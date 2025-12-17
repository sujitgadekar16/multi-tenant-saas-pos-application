package com.posapp.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.posapp.dto.UserDTO;
import com.posapp.entity.User;
import com.posapp.entity.UserType;
import com.posapp.service.UserService;
import com.posapp.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.data.domain.Page;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final ObjectMapper objectMapper;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public ResponseEntity<?> createUser(
            @RequestParam("user") String userDtoJson,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture) throws IOException {

        UserDTO userDTO = objectMapper.readValue(userDtoJson, UserDTO.class);

        if (SecurityUtils.hasRole("SUPER_ADMIN")) {
            if (userDTO.getUserType() == UserType.SUPER_ADMIN) {
                userDTO.setTenantId(null);
            } else {
                if (userDTO.getTenantId() == null) {
                    return ResponseEntity.badRequest().body("TenantID is mandatory for non-super admins");
                }
            }
        } else if (SecurityUtils.hasRole("COMPANY_ADMIN")) {
            if (userDTO.getUserType() != UserType.EMPLOYEE) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Company Admin can only create Employees");
            }
            userDTO.setTenantId(SecurityUtils.getCurrentTenantId());
        }

        User user = userService.createUser(userDTO, profilePicture);
        return ResponseEntity.ok(mapToDTO(user));
    }

    @PutMapping(value = "/{userId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateUser(
            @PathVariable Long userId,
            @RequestParam(value = "user") String userDtoJson,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture) throws IOException {

        UserDTO userDTO = objectMapper.readValue(userDtoJson, UserDTO.class);

        // Permission check
        User existingUser = userService.getUser(userId);
        Long currentUserId = SecurityUtils.getCurrentUserId();
        Long currentTenantId = SecurityUtils.getCurrentTenantId();

        if (SecurityUtils.hasRole("SUPER_ADMIN")) {
            // Can update anyone
        } else if (SecurityUtils.hasRole("COMPANY_ADMIN")) {
            if (!existingUser.getTenantId().equals(currentTenantId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }
        } else {
            // EMPLOYEE
            if (!existingUser.getId().equals(currentUserId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }
            // Employee constraints: cannot change userType, tenantId, active
            userDTO.setUserType(null);
            userDTO.setTenantId(null);
            userDTO.setActive(null);
        }

        User user = userService.updateUser(userId, userDTO, profilePicture);
        return ResponseEntity.ok(mapToDTO(user));
    }

    @PutMapping("/{userId}/reset-password")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public ResponseEntity<?> resetPassword(@PathVariable Long userId, @RequestBody Map<String, String> payload) {
        String newPassword = payload.get("password");
        if (newPassword == null)
            return ResponseEntity.badRequest().body("Password required");

        User existingUser = userService.getUser(userId);

        if (SecurityUtils.hasRole("COMPANY_ADMIN")) {
            if (!existingUser.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }
            if (existingUser.getUserType() != UserType.EMPLOYEE) {
                // Company admin shouldn't reset other Admins? Prompt says "only EMPLOYEE
                // users".
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Can only reset Employee passwords");
            }
        }

        userService.resetPassword(userId, newPassword);
        return ResponseEntity.ok("Password reset successfully");
    }

    @GetMapping
    public ResponseEntity<?> listUsers(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) String userType,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Page<User> userPage;

        if (SecurityUtils.hasRole("SUPER_ADMIN")) {
            // Super admin can see all users including other SUPER_ADMINs
            userPage = userService.searchUsers(tenantId, userType, search, page, size);
        } else if (SecurityUtils.hasRole("COMPANY_ADMIN")) {
            // Company admin can only see users in their tenant, excluding SUPER_ADMINs
            Long myTenantId = SecurityUtils.getCurrentTenantId();
            userPage = userService.searchUsersExcludingSuperAdmin(myTenantId, search, page, size);
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        // Convert to DTOs with tenant names
        Page<UserDTO> dtoPage = userPage.map(this::mapToDTO);
        return ResponseEntity.ok(dtoPage);
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMe() {
        Long userId = SecurityUtils.getCurrentUserId();
        User user = userService.getUser(userId);
        return ResponseEntity.ok(mapToDTO(user));
    }

    @PutMapping("/me/profile-picture")
    public ResponseEntity<?> updateProfilePicture(@RequestParam("file") MultipartFile file) throws IOException {
        Long userId = SecurityUtils.getCurrentUserId();
        userService.updateProfilePicture(userId, file);
        return ResponseEntity.ok("Profile picture updated");
    }

    @GetMapping("/{userId}/profile-picture")
    public ResponseEntity<?> getProfilePicture(@PathVariable Long userId) throws IOException {
        String filePath = userService.getProfilePicturePath(userId);
        if (filePath == null)
            return ResponseEntity.notFound().build();

        Path path = Paths.get("uploads/" + filePath);
        if (!Files.exists(path))
            return ResponseEntity.notFound().build();

        byte[] imageBytes = Files.readAllBytes(path);
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(imageBytes);
    }

    @GetMapping("/{userId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public ResponseEntity<?> getUser(@PathVariable Long userId) {
        User user = userService.getUser(userId);

        if (SecurityUtils.hasRole("COMPANY_ADMIN")) {
            if (!user.getTenantId().equals(SecurityUtils.getCurrentTenantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
            }
        }

        return ResponseEntity.ok(mapToDTO(user));
    }

    private UserDTO mapToDTO(User user) {
        String tenantName = null;
        if (user.getTenantId() != null) {
            try {
                tenantName = userService.getTenantName(user.getTenantId());
            } catch (Exception e) {
                // Tenant not found or error, leave null
            }
        }

        return UserDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .userType(user.getUserType())
                .tenantId(user.getTenantId())
                .tenantName(tenantName)
                .active(user.getActive())
                .build();
    }
}
