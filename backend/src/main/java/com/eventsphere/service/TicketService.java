package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.TicketCategory;
import com.eventsphere.exception.ApiException;
import com.eventsphere.repository.RegistrationRepository;
import com.eventsphere.repository.TicketCategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class TicketService {
    private final EventService eventService;
    private final TicketCategoryRepository repo;
    private final RegistrationRepository regRepo;

    public TicketDto toDto(TicketCategory t) {
        return new TicketDto(t.getId(), t.getName(), t.getDescription(), t.getPrice(), t.getTotalQuantity(),
                t.getRemainingQuantity(), t.getTotalQuantity() - t.getRemainingQuantity());
    }

    public List<TicketDto> forEvent(UUID eventId) {
        return repo.findByEventIdOrderByCreatedAtAsc(eventId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<TicketDto> list(UUID eventId) {
        eventService.getOwned(eventId);
        return forEvent(eventId);
    }

    @Transactional
    public TicketDto create(UUID eventId, TicketRequest r) {
        eventService.getOwned(eventId);
        TicketCategory t = new TicketCategory();
        t.setEventId(eventId);
        t.setName(r.name().trim());
        t.setDescription(r.description() == null || r.description().isBlank() ? null : r.description().trim());
        t.setPrice(r.price() == null ? BigDecimal.ZERO : r.price());
        t.setTotalQuantity(r.totalQuantity());
        t.setRemainingQuantity(r.totalQuantity());
        return toDto(repo.save(t));
    }

    @Transactional
    public TicketDto update(UUID eventId, UUID ticketId, TicketRequest r) {
        eventService.getOwned(eventId);
        TicketCategory t = repo.findByIdAndEventId(ticketId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Ticket category not found"));
        int sold = t.getTotalQuantity() - t.getRemainingQuantity();
        if (r.totalQuantity() < sold) {
            throw new ApiException(HttpStatus.CONFLICT, sold + " ticket(s) are already registered; quantity cannot be lower than that");
        }
        t.setName(r.name().trim());
        t.setDescription(r.description() == null || r.description().isBlank() ? null : r.description().trim());
        t.setPrice(r.price() == null ? BigDecimal.ZERO : r.price());
        t.setTotalQuantity(r.totalQuantity());
        t.setRemainingQuantity(r.totalQuantity() - sold);
        return toDto(repo.save(t));
    }

    @Transactional
    public void delete(UUID eventId, UUID ticketId) {
        eventService.getOwned(eventId);
        TicketCategory t = repo.findByIdAndEventId(ticketId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Ticket category not found"));
        if (regRepo.countByTicketCategoryId(ticketId) > 0) {
            throw new ApiException(HttpStatus.CONFLICT, "This category already has registrations and cannot be deleted");
        }
        repo.delete(t);
    }

    public TicketService(EventService eventService, TicketCategoryRepository repo, RegistrationRepository regRepo) { this.eventService = eventService; this.repo = repo; this.regRepo = regRepo; }
}
