package com.eventsphere.repository;

import com.eventsphere.entity.EventSection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface EventSectionRepository extends JpaRepository<EventSection, UUID> {
    List<EventSection> findByEventIdOrderByDisplayOrderAsc(UUID eventId);
}
