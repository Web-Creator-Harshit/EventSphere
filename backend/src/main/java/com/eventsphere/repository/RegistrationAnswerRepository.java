package com.eventsphere.repository;

import com.eventsphere.entity.RegistrationAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface RegistrationAnswerRepository extends JpaRepository<RegistrationAnswer, UUID> {
    List<RegistrationAnswer> findByRegistrationIdIn(Collection<UUID> registrationIds);
}
