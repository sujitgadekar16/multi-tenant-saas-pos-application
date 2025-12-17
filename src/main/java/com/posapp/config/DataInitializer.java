package com.posapp.config;

import com.posapp.entity.User;
import com.posapp.entity.UserType;
import com.posapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        String adminEmail = "sujitgadekar26@gmail.com";

        if (!userRepository.existsByEmail(adminEmail)) {
            User superAdmin = User.builder()
                    .name("Sujit Gadekar")
                    .email(adminEmail)
                    .password(passwordEncoder.encode("Sujit@123"))
                    .phone("00000000")
                    .userType(UserType.SUPER_ADMIN)
                    .tenantId(null)
                    .active(true)
                    .build();

            userRepository.save(superAdmin);
            System.out.println("Default SUPER_ADMIN created.");
        }
    }
}
