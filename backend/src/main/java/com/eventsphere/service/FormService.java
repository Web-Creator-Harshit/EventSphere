package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.FieldType;
import com.eventsphere.entity.FormField;
import com.eventsphere.exception.ApiException;
import com.eventsphere.repository.FormFieldRepository;
import com.eventsphere.util.Json;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class FormService {
    private final EventService eventService;
    private final FormFieldRepository repo;

    public static FormFieldDto toDto(FormField f) {
        return new FormFieldDto(f.getId(), f.getLabel(), f.getFieldType(), f.isRequired(),
                Json.readList(f.getOptions(), String.class));
    }

    public List<FormFieldDto> forEvent(UUID eventId) {
        return repo.findByEventIdOrderByDisplayOrderAsc(eventId).stream().map(FormService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<FormFieldDto> list(UUID eventId) {
        eventService.getOwned(eventId);
        return forEvent(eventId);
    }

    /** Upsert by id so existing registration answers keep pointing at the same field. */
    @Transactional
    public List<FormFieldDto> save(UUID eventId, FormFieldsRequest req) {
        eventService.getOwned(eventId);
        Map<UUID, FormField> existing = repo.findByEventIdOrderByDisplayOrderAsc(eventId).stream()
                .collect(Collectors.toMap(FormField::getId, Function.identity()));
        Set<UUID> keep = new HashSet<>();
        int order = 0;
        for (FormFieldDto d : req.fields()) {
            boolean needsOptions = d.fieldType() == FieldType.DROPDOWN || d.fieldType() == FieldType.RADIO
                    || d.fieldType() == FieldType.CHECKBOX;
            List<String> options = d.options() == null ? List.of() : d.options().stream()
                    .filter(Objects::nonNull).map(String::trim).filter(o -> !o.isEmpty()).distinct().toList();
            if (needsOptions && options.isEmpty()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "\"" + d.label() + "\" needs at least one option");
            }
            FormField f = d.id() != null && existing.containsKey(d.id()) ? existing.get(d.id()) : new FormField();
            f.setEventId(eventId);
            f.setLabel(d.label().trim());
            f.setFieldType(d.fieldType());
            f.setRequired(d.required());
            f.setOptions(needsOptions ? Json.write(options) : null);
            f.setDisplayOrder(order++);
            keep.add(repo.save(f).getId());
        }
        existing.values().stream().filter(f -> !keep.contains(f.getId())).forEach(repo::delete);
        return forEvent(eventId);
    }

    public FormService(EventService eventService, FormFieldRepository repo) { this.eventService = eventService; this.repo = repo; }
}
