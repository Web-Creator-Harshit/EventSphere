package com.eventsphere.controller;

import com.eventsphere.dto.Dtos.ParticipantDto;
import com.eventsphere.service.ParticipantService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/events/{eventId}/participants")
public class ParticipantController {
    private final ParticipantService service;

    @GetMapping
    public List<ParticipantDto> list(@PathVariable UUID eventId,
                                     @RequestParam(required = false) String q,
                                     @RequestParam(required = false) UUID ticketId,
                                     @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                     @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.search(eventId, q, ticketId, from, to);
    }

    @GetMapping("/{registrationId}")
    public ParticipantDto get(@PathVariable UUID eventId, @PathVariable UUID registrationId) {
        return service.get(eventId, registrationId);
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> export(@PathVariable UUID eventId,
                                         @RequestParam(required = false) String q,
                                         @RequestParam(required = false) UUID ticketId,
                                         @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                         @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        byte[] csv = service.exportCsv(eventId, q, ticketId, from, to);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename("participants.csv").build().toString())
                .contentType(new MediaType("text", "csv", java.nio.charset.StandardCharsets.UTF_8))
                .body(csv);
    }

    public ParticipantController(ParticipantService service) { this.service = service; }
}
