package com.eventsphere.repository;

import com.eventsphere.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface OrganizationRepository extends JpaRepository<Organization, UUID> {
    Optional<Organization> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
}
