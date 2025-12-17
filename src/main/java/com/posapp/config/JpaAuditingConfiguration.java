package com.posapp.config;

import com.posapp.util.SecurityUtils;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

import java.util.Optional;

@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorProvider")
public class JpaAuditingConfiguration {

    @Bean
    public AuditorAware<Long> auditorProvider() {
        return new AuditorAwareImpl();
    }

    public static class AuditorAwareImpl implements AuditorAware<Long> {
        @Override
        public Optional<Long> getCurrentAuditor() {
            try {
                Long userId = SecurityUtils.getCurrentUserId();
                System.out.println("AuditorAware - Current User ID: " + userId);
                return Optional.ofNullable(userId);
            } catch (Exception e) {
                System.err.println("AuditorAware - Error getting current user: " + e.getMessage());
                e.printStackTrace();
                return Optional.empty();
            }
        }
    }
}
