package com.eventsphere.repository;

import com.eventsphere.entity.FormField;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FormFieldRepository extends JpaRepository<FormField, UUID> {
    List<FormField> findByEventIdOrderByDisplayOrderAsc(UUID eventId);
}
