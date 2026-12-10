package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.*;
import com.eventsphere.exception.ApiException;
import com.eventsphere.repository.EventRepository;
import com.eventsphere.repository.EventSectionRepository;
import com.eventsphere.repository.RegistrationRepository;
import com.eventsphere.security.CurrentOrg;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class EventService {
    private static final SecureRandom RANDOM = new SecureRandom();

    private final EventRepository eventRepo;
    private final EventSectionRepository sectionRepo;
    private final RegistrationRepository regRepo;

    /** Loads an event ONLY if it belongs to the authenticated organisation. 404 otherwise (no existence leak). */
    public Event getOwned(UUID id) {
        return eventRepo.findByIdAndOrganizationId(id, CurrentOrg.id())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
    }

    public EventDto toDto(Event e) {
        return new EventDto(e.getId(), e.getTitle(), e.getSlug(), e.getDescription(), e.getCategory(), e.getMode(),
                e.getVenue(), e.getStartAt(), e.getEndAt(), e.getStatus(), e.getOrganizerName(), e.getContactEmail(),
                e.getContactPhone(), e.getBannerUrl(), e.getLogoUrl(), e.getRegistrationStart(),
                e.getRegistrationEnd(), e.getMaxRegistrations(), e.getTemplate(), e.getThemeColor(),
                e.getFontFamily(), e.getHeroHeading(), e.getHeroSubheading(), e.getCreatedAt(),
                regRepo.countByEventId(e.getId()));
    }

    @Transactional(readOnly = true)
    public List<EventDto> list() {
        return eventRepo.findByOrganizationIdOrderByCreatedAtDesc(CurrentOrg.id()).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public EventDto get(UUID id) {
        return toDto(getOwned(id));
    }

    @Transactional
    public EventDto create(EventRequest r) {
        Event e = new Event();
        e.setOrganizationId(CurrentOrg.id());
        apply(e, r);
        if (r.slug() != null && !r.slug().isBlank()) {
            if (eventRepo.existsBySlug(r.slug())) throw new ApiException(HttpStatus.CONFLICT, "This public URL is already taken");
            e.setSlug(r.slug());
        } else {
            e.setSlug(uniqueSlug(r.title()));
        }
        e = eventRepo.save(e);
        seedSections(e);
        return toDto(e);
    }

    @Transactional
    public EventDto update(UUID id, EventRequest r) {
        Event e = getOwned(id);
        apply(e, r);   // slug is intentionally immutable after creation so shared links never break
        return toDto(eventRepo.save(e));
    }

    @Transactional
    public EventDto publish(UUID id) {
        Event e = getOwned(id);
        e.setStatus(EventStatus.PUBLISHED);
        return toDto(eventRepo.save(e));
    }

    @Transactional
    public EventDto unpublish(UUID id) {
        Event e = getOwned(id);
        e.setStatus(EventStatus.DRAFT);
        return toDto(eventRepo.save(e));
    }

    @Transactional
    public EventDto close(UUID id) {
        Event e = getOwned(id);
        if (e.getStatus() != EventStatus.PUBLISHED) {
            throw new ApiException(HttpStatus.CONFLICT, "Only a published event can be closed");
        }
        e.setStatus(EventStatus.CLOSED);
        return toDto(eventRepo.save(e));
    }

    @Transactional
    public void delete(UUID id, boolean force) {
        Event e = getOwned(id);
        long count = regRepo.countByEventId(id);
        if (count > 0 && !force) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "This event has " + count + " registration(s). Confirm to delete them together with the event.");
        }
        eventRepo.delete(e);   // children are removed by ON DELETE CASCADE
    }

    // ------------------------------------------------------------------
    private void apply(Event e, EventRequest r) {
        if (r.endAt().isBefore(r.startAt())) throw new ApiException(HttpStatus.BAD_REQUEST, "End time must be after the start time");
        if (r.registrationStart() != null && r.registrationEnd() != null && r.registrationEnd().isBefore(r.registrationStart()))
            throw new ApiException(HttpStatus.BAD_REQUEST, "Registration end must be after registration start");
        e.setTitle(r.title().trim());
        e.setDescription(blank(r.description()));
        e.setCategory(blank(r.category()));
        e.setMode(r.mode());
        e.setVenue(blank(r.venue()));
        e.setStartAt(r.startAt());
        e.setEndAt(r.endAt());
        e.setOrganizerName(blank(r.organizerName()));
        e.setContactEmail(blank(r.contactEmail()));
        e.setContactPhone(blank(r.contactPhone()));
        e.setBannerUrl(blank(r.bannerUrl()));
        e.setLogoUrl(blank(r.logoUrl()));
        e.setRegistrationStart(r.registrationStart());
        e.setRegistrationEnd(r.registrationEnd());
        e.setMaxRegistrations(r.maxRegistrations());
        if (!isBlank(r.template())) e.setTemplate(r.template());
        if (!isBlank(r.themeColor())) e.setThemeColor(r.themeColor());
        if (!isBlank(r.fontFamily())) e.setFontFamily(r.fontFamily());
        e.setHeroHeading(blank(r.heroHeading()));
        e.setHeroSubheading(blank(r.heroSubheading()));
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static String blank(String s) {
        return isBlank(s) ? null : s.trim();
    }

    private String uniqueSlug(String title) {
        String base = Normalizer.normalize(title, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-+|-+$", "");
        if (base.isEmpty()) base = "event";
        if (base.length() > 80) base = base.substring(0, 80).replaceAll("-+$", "");
        String slug = base;
        while (eventRepo.existsBySlug(slug)) {
            slug = base + "-" + Integer.toString(RANDOM.nextInt(36 * 36 * 36 * 36), 36);
        }
        return slug;
    }

    private void seedSections(Event e) {
        Object[][] defaults = {
                {SectionType.ABOUT, "About the Event", true},
                {SectionType.SCHEDULE, "Event Schedule", false},
                {SectionType.SPEAKERS, "Speakers & Guests", false},
                {SectionType.SPONSORS, "Sponsors", false},
                {SectionType.VENUE, "Venue Details", false},
                {SectionType.FAQ, "FAQs", false},
                {SectionType.CONTACT, "Contact Information", false}};
        int order = 0;
        for (Object[] d : defaults) {
            EventSection s = new EventSection();
            s.setEventId(e.getId());
            s.setType((SectionType) d[0]);
            s.setTitle((String) d[1]);
            s.setEnabled((Boolean) d[2]);
            s.setDisplayOrder(order++);
            if (s.getType() == SectionType.ABOUT) s.setContent(e.getDescription());
            sectionRepo.save(s);
        }
    }

    public EventService(EventRepository eventRepo, EventSectionRepository sectionRepo, RegistrationRepository regRepo) { this.eventRepo = eventRepo; this.sectionRepo = sectionRepo; this.regRepo = regRepo; }
}
