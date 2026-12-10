package com.eventsphere.controller;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.service.EmailService;
import com.eventsphere.service.PublicEventService;
import com.eventsphere.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Unauthenticated endpoints used by visitors. */
@RestController
@RequestMapping("/api/public")
public class PublicController {
    private final PublicEventService publicService;
    private final RegistrationService registrationService;
    private final EmailService emailService;

    @GetMapping("/events")
    public List<PublicEventSummary> events() {
        return publicService.list();
    }

    @GetMapping("/events/{slug}")
    public PublicEventDto event(@PathVariable String slug) {
        return publicService.detail(slug);
    }

    @PostMapping("/events/{slug}/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegistrationResponse register(@PathVariable String slug, @Valid @RequestBody RegisterRequest r) {
        RegistrationResponse res = registrationService.register(slug, r);   // transaction commits here
        emailService.sendConfirmation(res);                                  // async, after commit
        return res;
    }

    @GetMapping("/registrations/{number}")
    public RegistrationResponse registration(@PathVariable String number) {
        return registrationService.lookup(number);
    }

    public PublicController(PublicEventService publicService, RegistrationService registrationService, EmailService emailService) { this.publicService = publicService; this.registrationService = registrationService; this.emailService = emailService; }
}
