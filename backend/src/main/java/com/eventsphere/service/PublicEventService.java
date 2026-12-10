package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.*;
import com.eventsphere.exception.ApiException;
import com.eventsphere.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class PublicEventService {
    private final EventRepository eventRepo;
    private final OrganizationRepository orgRepo;
    private final SectionService sectionService;
    private final FormService formService;
    private final TicketService ticketService;
    private final RegistrationRepository regRepo;
    private final RegistrationPolicy policy;

    @Transactional(readOnly = true)
    public List<PublicEventSummary> list() {
        List<Event> events = eventRepo.findByStatusOrderByStartAtAsc(EventStatus.PUBLISHED);
        Map<java.util.UUID, String> orgNames = orgRepo.findAllById(events.stream().map(Event::getOrganizationId).distinct().toList())
                .stream().collect(Collectors.toMap(Organization::getId, Organization::getName));
        return events.stream().map(e -> new PublicEventSummary(e.getSlug(), e.getTitle(), e.getCategory(), e.getMode(),
                e.getVenue(), e.getStartAt(), e.getEndAt(), e.getBannerUrl(), e.getThemeColor(),
                orgNames.get(e.getOrganizationId()), e.getStatus())).toList();
    }

    /** Public pages show PUBLISHED and CLOSED events; DRAFT events do not exist for visitors. */
    @Transactional(readOnly = true)
    public PublicEventDto detail(String slug) {
        Event e = eventRepo.findBySlug(slug)
                .filter(ev -> ev.getStatus() != EventStatus.DRAFT)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
        return build(e, false);
    }

    public PublicEventDto build(Event e, boolean includeDisabledSections) {
        Organization org = orgRepo.findById(e.getOrganizationId()).orElse(null);
        List<TicketDto> tickets = ticketService.forEvent(e.getId());
        long registered = regRepo.countByEventId(e.getId());
        int ticketSeats = tickets.stream().mapToInt(TicketDto::remainingQuantity).sum();
        int seatsRemaining = e.getMaxRegistrations() == null ? ticketSeats
                : (int) Math.max(0, Math.min(ticketSeats, e.getMaxRegistrations() - registered));
        String reason = policy.closedReason(e, registered, seatsRemaining);
        return new PublicEventDto(e.getSlug(), e.getTitle(), e.getDescription(), e.getCategory(), e.getMode(),
                e.getVenue(), e.getStartAt(), e.getEndAt(), e.getStatus(), e.getOrganizerName(), e.getContactEmail(),
                e.getContactPhone(), e.getBannerUrl(), e.getLogoUrl(), e.getTemplate(), e.getThemeColor(),
                e.getFontFamily(), e.getHeroHeading(), e.getHeroSubheading(),
                org == null ? null : org.getName(), org == null ? null : org.getLogoUrl(),
                e.getRegistrationStart(), e.getRegistrationEnd(), reason == null, reason, seatsRemaining,
                sectionService.forEvent(e.getId(), !includeDisabledSections), formService.forEvent(e.getId()), tickets);
    }

    public PublicEventService(EventRepository eventRepo, OrganizationRepository orgRepo, SectionService sectionService, FormService formService, TicketService ticketService, RegistrationRepository regRepo, RegistrationPolicy policy) { this.eventRepo = eventRepo; this.orgRepo = orgRepo; this.sectionService = sectionService; this.formService = formService; this.ticketService = ticketService; this.regRepo = regRepo; this.policy = policy; }
}
