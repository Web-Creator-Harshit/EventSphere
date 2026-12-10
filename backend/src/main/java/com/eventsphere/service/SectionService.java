package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.EventSection;
import com.eventsphere.repository.EventSectionRepository;
import com.eventsphere.util.Json;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class SectionService {
    private final EventService eventService;
    private final EventSectionRepository repo;

    public static SectionDto toDto(EventSection s) {
        return new SectionDto(s.getId(), s.getType(), s.getTitle(), s.getContent(),
                Json.readList(s.getItems(), SectionItemDto.class), s.isEnabled());
    }

    public List<SectionDto> forEvent(UUID eventId, boolean onlyEnabled) {
        return repo.findByEventIdOrderByDisplayOrderAsc(eventId).stream()
                .filter(s -> !onlyEnabled || s.isEnabled()).map(SectionService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<SectionDto> list(UUID eventId) {
        eventService.getOwned(eventId);
        return forEvent(eventId, false);
    }

    /** Replace-all semantics: the list order sent by the client becomes the display order. */
    @Transactional
    public List<SectionDto> save(UUID eventId, SectionsRequest req) {
        eventService.getOwned(eventId);
        Map<UUID, EventSection> existing = repo.findByEventIdOrderByDisplayOrderAsc(eventId).stream()
                .collect(Collectors.toMap(EventSection::getId, Function.identity()));
        Set<UUID> keep = new HashSet<>();
        int order = 0;
        for (SectionDto d : req.sections()) {
            EventSection s = d.id() != null && existing.containsKey(d.id()) ? existing.get(d.id()) : new EventSection();
            s.setEventId(eventId);
            s.setType(d.type());
            s.setTitle(d.title().trim());
            s.setContent(d.content());
            s.setItems(d.items() == null || d.items().isEmpty() ? null : Json.write(d.items()));
            s.setEnabled(d.enabled());
            s.setDisplayOrder(order++);
            s = repo.save(s);
            keep.add(s.getId());
        }
        existing.values().stream().filter(s -> !keep.contains(s.getId())).forEach(repo::delete);
        return forEvent(eventId, false);
    }

    public SectionService(EventService eventService, EventSectionRepository repo) { this.eventService = eventService; this.repo = repo; }
}
