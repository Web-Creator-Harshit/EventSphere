package com.eventsphere.controller;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.service.DashboardService;
import com.eventsphere.service.EventService;
import com.eventsphere.service.PublicEventService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
public class EventController {
    private final EventService eventService;
    private final PublicEventService publicService;
    private final DashboardService dashboardService;

    @GetMapping("/api/dashboard")
    public DashboardDto dashboard() {
        return dashboardService.dashboard();
    }

    @GetMapping("/api/events")
    public List<EventDto> list() {
        return eventService.list();
    }

    @PostMapping("/api/events")
    @ResponseStatus(HttpStatus.CREATED)
    public EventDto create(@Valid @RequestBody EventRequest r) {
        return eventService.create(r);
    }

    @GetMapping("/api/events/{id}")
    public EventDto get(@PathVariable UUID id) {
        return eventService.get(id);
    }

    @PutMapping("/api/events/{id}")
    public EventDto update(@PathVariable UUID id, @Valid @RequestBody EventRequest r) {
        return eventService.update(id, r);
    }

    @DeleteMapping("/api/events/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id, @RequestParam(defaultValue = "false") boolean force) {
        eventService.delete(id, force);
    }

    @PostMapping("/api/events/{id}/publish")
    public EventDto publish(@PathVariable UUID id) {
        return eventService.publish(id);
    }

    @PostMapping("/api/events/{id}/unpublish")
    public EventDto unpublish(@PathVariable UUID id) {
        return eventService.unpublish(id);
    }

    @PostMapping("/api/events/{id}/close")
    public EventDto close(@PathVariable UUID id) {
        return eventService.close(id);
    }

    /** Owner-only preview of the landing page, available while the event is still a DRAFT. */
    @GetMapping("/api/events/{id}/preview")
    public PublicEventDto preview(@PathVariable UUID id) {
        return publicService.build(eventService.getOwned(id), true);
    }

    @GetMapping("/api/events/{id}/stats")
    public EventStatsDto stats(@PathVariable UUID id) {
        return dashboardService.eventStats(id);
    }

    public EventController(EventService eventService, PublicEventService publicService, DashboardService dashboardService) { this.eventService = eventService; this.publicService = publicService; this.dashboardService = dashboardService; }
}
