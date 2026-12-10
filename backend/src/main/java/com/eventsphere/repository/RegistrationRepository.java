package com.eventsphere.repository;

import com.eventsphere.entity.Registration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RegistrationRepository extends JpaRepository<Registration, UUID>, JpaSpecificationExecutor<Registration> {
    long countByEventId(UUID eventId);
    long countByTicketCategoryId(UUID ticketCategoryId);
    boolean existsByRegistrationNumber(String registrationNumber);
    Optional<Registration> findByRegistrationNumber(String registrationNumber);
    Optional<Registration> findByIdAndEventId(UUID id, UUID eventId);
    List<Registration> findByEventId(UUID eventId);
    List<Registration> findTop5ByEventIdInOrderByCreatedAtDesc(Collection<UUID> eventIds);
}
