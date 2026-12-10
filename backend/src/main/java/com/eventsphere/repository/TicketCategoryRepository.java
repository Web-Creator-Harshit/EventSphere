package com.eventsphere.repository;

import com.eventsphere.entity.TicketCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TicketCategoryRepository extends JpaRepository<TicketCategory, UUID> {
    List<TicketCategory> findByEventIdOrderByCreatedAtAsc(UUID eventId);
    Optional<TicketCategory> findByIdAndEventId(UUID id, UUID eventId);

    /** Atomic decrement. Returns 0 when no seat is left, so two concurrent requests can never both take the last seat. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update TicketCategory t set t.remainingQuantity = t.remainingQuantity - 1 "
            + "where t.id = :id and t.remainingQuantity > 0")
    int decrementRemaining(@Param("id") UUID id);
}
