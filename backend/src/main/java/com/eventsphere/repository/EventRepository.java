package com.eventsphere.repository;

import com.eventsphere.entity.Event;
import com.eventsphere.entity.EventStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EventRepository extends JpaRepository<Event, UUID> {
    List<Event> findByOrganizationIdOrderByCreatedAtDesc(UUID organizationId);
    Optional<Event> findByIdAndOrganizationId(UUID id, UUID organizationId);
    Optional<Event> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<Event> findByStatusOrderByStartAtAsc(EventStatus status);

    /** Row lock used to serialise registrations per event (prevents overbooking). */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Event e where e.id = :id")
    Optional<Event> findByIdForUpdate(@Param("id") UUID id);
}
