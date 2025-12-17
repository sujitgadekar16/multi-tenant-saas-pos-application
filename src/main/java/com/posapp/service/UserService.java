package com.posapp.service;

import com.posapp.dto.UserDTO;
import com.posapp.entity.User;
import com.posapp.entity.UserType;
import com.posapp.exception.ResourceNotFoundException;
import com.posapp.repository.UserListProjection;
import com.posapp.repository.UserRepository;
import com.posapp.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;

import java.io.IOException;
import java.util.List;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TenantRepository tenantRepository;

    @Transactional
    public User createUser(UserDTO dto, MultipartFile profilePic) throws IOException {
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        User user = User.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .userType(dto.getUserType())
                .tenantId(dto.getTenantId())
                .password(passwordEncoder.encode(dto.getPassword()))
                .active(true)
                .build();

        if (profilePic != null && !profilePic.isEmpty()) {
            String filePath = saveFile(profilePic, "profile-pictures");
            user.setProfilePicture(filePath);
        }

        return userRepository.save(user);
    }

    @Transactional
    public User updateUser(Long userId, UserDTO dto, MultipartFile profilePic) throws IOException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (dto.getName() != null)
            user.setName(dto.getName());
        if (dto.getPhone() != null)
            user.setPhone(dto.getPhone());

        if (dto.getEmail() != null && !dto.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(dto.getEmail())) {
                throw new IllegalArgumentException("Email already exists");
            }
            user.setEmail(dto.getEmail());
        }

        if (dto.getActive() != null)
            user.setActive(dto.getActive());

        if (profilePic != null && !profilePic.isEmpty()) {
            String filePath = saveFile(profilePic, "profile-pictures");
            user.setProfilePicture(filePath);
        }

        return userRepository.save(user);
    }

    public List<UserListProjection> listUsers(Long tenantId, String userType) {
        if (userType != null && userType.isEmpty())
            userType = null;
        return userRepository.findAllProjectedByTenantIdAndUserType(tenantId, userType);
    }

    public Page<User> searchUsers(Long tenantId, String userType, String search,
            int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Specification<User> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (tenantId != null) {
                predicates.add(cb.equal(root.get("tenantId"), tenantId));
            }

            if (userType != null && !userType.isEmpty()) {
                predicates.add(cb.equal(root.get("userType"), UserType.valueOf(userType)));
            }

            if (search != null && !search.isEmpty()) {
                String searchPattern = "%" + search.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), searchPattern),
                        cb.like(cb.lower(root.get("email")), searchPattern)));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return userRepository.findAll(spec, pageable);
    }

    public Page<User> searchUsersExcludingSuperAdmin(Long tenantId, String search,
            int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Specification<User> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Filter by tenant
            if (tenantId != null) {
                predicates.add(cb.equal(root.get("tenantId"), tenantId));
            }

            // Exclude SUPER_ADMIN users
            predicates.add(cb.notEqual(root.get("userType"), UserType.SUPER_ADMIN));

            if (search != null && !search.isEmpty()) {
                String searchPattern = "%" + search.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), searchPattern),
                        cb.like(cb.lower(root.get("email")), searchPattern)));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return userRepository.findAll(spec, pageable);
    }

    public User getUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional
    public void resetPassword(Long userId, String newPassword) {
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Transactional
    public void changePassword(Long userId, String currentPassword, String newPassword) {
        User user = getUser(userId);
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new IllegalArgumentException("Incorrect current password");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Transactional
    public void updateProfilePicture(Long userId, MultipartFile file) throws IOException {
        User user = getUser(userId);
        if (file != null && !file.isEmpty()) {
            String filePath = saveFile(file, "profile-pictures");
            user.setProfilePicture(filePath);
            userRepository.save(user);
        }
    }

    public String getProfilePicturePath(Long userId) {
        User user = getUser(userId);
        return user.getProfilePicture();
    }

    private String saveFile(MultipartFile file, String directory) throws IOException {
        String uploadDir = "uploads/" + directory;
        Path uploadPath = Paths.get(uploadDir);

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        return directory + "/" + filename;
    }

    public String getTenantName(Long tenantId) {
        return tenantRepository.findById(tenantId)
                .map(tenant -> tenant.getName())
                .orElse(null);
    }
}
