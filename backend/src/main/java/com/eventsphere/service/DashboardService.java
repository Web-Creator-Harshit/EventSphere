package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.Event;
import com.eventsphere.entity.EventStatus;
import com.eventsphere.entity.Registration;
import com.eventsphere.entity.TicketCategory;
import com.eventsphere.repository.EventRepository;
import com.eventsphere.repository.RegistrationRepository;
import com.eventsphere.repository.TicketCategoryRepository;
import com.eventsphere.security.CurrentOrg;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class DashboardService {
    private final EventRepository eventRepo;
    private final RegistrationRepository regRepo;
    private final TicketCategoryRepository ticketRepo;
    private final EventService eventService;

    @Value("${app.timezone:Asia/Kolkata}")
    private String timezone;

    @Transactional(readOnly = true)
    public DashboardDto dashboard() {
        List<Event> events = eventRepo.findByOrganizationIdOrderByCreatedAtDesc(CurrentOrg.id());
        LocalDateTime now = LocalDateTime.now(ZoneId.of(timezone));
        Map<UUID, Long> counts = new HashMap<>();
        events.forEach(e -> counts.put(e.getId(), regRepo.countByEventId(e.getId())));
        long totalRegs = counts.values().stream().mapToLong(Long::longValue).sum();

        List<EventDto> upcoming = events.stream().filter(e -> e.getEndAt().isAfter(now))
                .sorted(Comparator.comparing(Event::getStartAt)).map(eventService::toDto).toList();
        List<EventDto> past = events.stream().filter(e -> !e.getEndAt().isAfter(now))
                .sorted(Comparator.comparing(Event::getStartAt).reversed()).map(eventService::toDto).toList();

        Map<UUID, String> titles = events.stream().collect(Collectors.toMap(Event::getId, Event::getTitle));
        List<RecentRegistration> recent = events.isEmpty() ? List.of()
                : regRepo.findTop5ByEventIdInOrderByCreatedAtDesc(titles.keySet()).stream()
                .map(r -> new RecentRegistration(r.getParticipantName(), titles.get(r.getEventId()),
                        r.getRegistrationNumber(), r.getCreatedAt())).toList();

        return new DashboardDto(events.size(),
                events.stream().filter(e -> e.getStatus() == EventStatus.PUBLISHED).count(),
                totalRegs, upcoming.size(), past.size(),
                events.stream().map(e -> new EventCount(e.getId(), e.getTitle(), counts.get(e.getId()))).toList(),
                recent, upcoming, past);
    }

    @Transactional(readOnly = true)
    public EventStatsDto eventStats(UUID eventId) {
        eventService.getOwned(eventId);
        List<TicketCategory> tickets = ticketRepo.findByEventIdOrderByCreatedAtAsc(eventId);
        List<TicketStat> perTicket = tickets.stream().map(t -> new TicketStat(t.getName(), t.getTotalQuantity(),
                t.getRemainingQuantity(), t.getTotalQuantity() - t.getRemainingQuantity())).toList();
        List<Registration> regs = regRepo.findByEventId(eventId);
        ZoneId zone = ZoneId.of(timezone);
        TreeMap<LocalDate, Long> byDay = regs.stream().collect(Collectors.groupingBy(
                r -> r.getCreatedAt().atZone(zone).toLocalDate(), TreeMap::new, Collectors.counting()));
        List<DayCount> overTime = byDay.entrySet().stream().map(en -> new DayCount(en.getKey(), en.getValue())).toList();
        return new EventStatsDto(regs.size(), tickets.stream().mapToInt(TicketCategory::getRemainingQuantity).sum(),
                perTicket, overTime);
    }

    public DashboardService(EventRepository eventRepo, RegistrationRepository regRepo, TicketCategoryRepository ticketRepo, EventService eventService) { this.eventRepo = eventRepo; this.regRepo = regRepo; this.ticketRepo = ticketRepo; this.eventService = eventService; }
}
