package com.eventsphere.controller;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.service.FormService;
import com.eventsphere.service.SectionService;
import com.eventsphere.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/** Landing-page sections, registration-form fields and ticket categories of an owned event. */
@RestController
@RequestMapping("/api/events/{eventId}")
public class EventContentController {
    private final SectionService sectionService;
    private final FormService formService;
    private final TicketService ticketService;

    @GetMapping("/sections")
    public List<SectionDto> sections(@PathVariable UUID eventId) {
        return sectionService.list(eventId);
    }

    @PutMapping("/sections")
    public List<SectionDto> saveSections(@PathVariable UUID eventId, @Valid @RequestBody SectionsRequest r) {
        return sectionService.save(eventId, r);
    }

    @GetMapping("/form-fields")
    public List<FormFieldDto> formFields(@PathVariable UUID eventId) {
        return formService.list(eventId);
    }

    @PutMapping("/form-fields")
    public List<FormFieldDto> saveFormFields(@PathVariable UUID eventId, @Valid @RequestBody FormFieldsRequest r) {
        return formService.save(eventId, r);
    }

    @GetMapping("/tickets")
    public List<TicketDto> tickets(@PathVariable UUID eventId) {
        return ticketService.list(eventId);
    }

    @PostMapping("/tickets")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketDto createTicket(@PathVariable UUID eventId, @Valid @RequestBody TicketRequest r) {
        return ticketService.create(eventId, r);
    }

    @PutMapping("/tickets/{ticketId}")
    public TicketDto updateTicket(@PathVariable UUID eventId, @PathVariable UUID ticketId, @Valid @RequestBody TicketRequest r) {
        return ticketService.update(eventId, ticketId, r);
    }

    @DeleteMapping("/tickets/{ticketId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTicket(@PathVariable UUID eventId, @PathVariable UUID ticketId) {
        ticketService.delete(eventId, ticketId);
    }

    public EventContentController(SectionService sectionService, FormService formService, TicketService ticketService) { this.sectionService = sectionService; this.formService = formService; this.ticketService = ticketService; }
}
