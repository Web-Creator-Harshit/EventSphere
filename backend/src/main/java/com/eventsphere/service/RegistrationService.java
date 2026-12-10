package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.*;
import com.eventsphere.exception.ApiException;
import com.eventsphere.repository.*;
import com.eventsphere.util.Json;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class RegistrationService {
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final Pattern PHONE = Pattern.compile("^[+]?[0-9\\s-]{7,15}$");
    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private final EventRepository eventRepo;
    private final TicketCategoryRepository ticketRepo;
    private final FormFieldRepository fieldRepo;
    private final RegistrationRepository regRepo;
    private final RegistrationAnswerRepository answerRepo;
    private final RegistrationPolicy policy;

    /**
     * Critical path. The event row is locked (SELECT ... FOR UPDATE) so registrations for one event are
     * serialised, and the seat is taken with an atomic "UPDATE ... WHERE remaining > 0". The DB CHECK
     * constraint (remaining >= 0) is the last line of defence.
     */
    @Transactional
    public RegistrationResponse register(String slug, RegisterRequest req) {
        Event found = eventRepo.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
        Event event = eventRepo.findByIdForUpdate(found.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));

        TicketCategory ticket = ticketRepo.findByIdAndEventId(req.ticketCategoryId(), event.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected ticket category is invalid"));

        String reason = policy.closedReason(event, regRepo.countByEventId(event.getId()), ticket.getRemainingQuantity());
        if (reason != null) throw new ApiException(HttpStatus.CONFLICT, reason);

        List<FormField> fields = fieldRepo.findByEventIdOrderByDisplayOrderAsc(event.getId());
        List<RegistrationAnswer> answers = validateAnswers(fields, req.answers());

        if (ticketRepo.decrementRemaining(ticket.getId()) == 0) {
            throw new ApiException(HttpStatus.CONFLICT, "This ticket category is sold out.");
        }

        Registration reg = new Registration();
        reg.setEventId(event.getId());
        reg.setTicketCategoryId(ticket.getId());
        reg.setRegistrationNumber(newRegistrationNumber());
        reg.setParticipantName(req.name().trim());
        reg.setParticipantEmail(req.email().trim().toLowerCase());
        reg.setParticipantPhone(req.phone() == null || req.phone().isBlank() ? null : req.phone().trim());
        reg = regRepo.save(reg);

        for (RegistrationAnswer a : answers) a.setRegistrationId(reg.getId());
        answerRepo.saveAll(answers);

        return new RegistrationResponse(reg.getRegistrationNumber(), event.getTitle(), event.getSlug(),
                reg.getParticipantName(), reg.getParticipantEmail(), ticket.getName(), reg.getCreatedAt(),
                event.getStartAt(), event.getVenue());
    }

    /** Confirmation page lookup. The e-mail is masked because the number alone is the "key". */
    @Transactional(readOnly = true)
    public RegistrationResponse lookup(String number) {
        Registration r = regRepo.findByRegistrationNumber(number.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Registration not found"));
        Event e = eventRepo.findById(r.getEventId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found"));
        String ticket = ticketRepo.findById(r.getTicketCategoryId()).map(TicketCategory::getName).orElse("");
        return new RegistrationResponse(r.getRegistrationNumber(), e.getTitle(), e.getSlug(), r.getParticipantName(),
                maskEmail(r.getParticipantEmail()), ticket, r.getCreatedAt(), e.getStartAt(), e.getVenue());
    }

    static String maskEmail(String email) {
        int at = email.indexOf('@');
        if (at <= 1) return email;
        return email.charAt(0) + "***" + email.substring(at);
    }

    private String newRegistrationNumber() {
        String n;
        do {
            StringBuilder sb = new StringBuilder("ES-");
            for (int i = 0; i < 8; i++) sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
            n = sb.toString();
        } while (regRepo.existsByRegistrationNumber(n));
        return n;
    }

    // ------------------------------------------------------------------ validation of dynamic answers
    List<RegistrationAnswer> validateAnswers(List<FormField> fields, List<AnswerInput> inputs) {
        Map<UUID, List<String>> given = new HashMap<>();
        if (inputs != null) {
            for (AnswerInput in : inputs) {
                if (in.fieldId() != null) given.put(in.fieldId(), in.values() == null ? List.of() : in.values());
            }
        }
        Set<UUID> known = new HashSet<>();
        fields.forEach(f -> known.add(f.getId()));
        for (UUID id : given.keySet()) {
            if (!known.contains(id)) throw new ApiException(HttpStatus.BAD_REQUEST, "Form has changed, please reload and try again");
        }

        Map<String, String> errors = new LinkedHashMap<>();
        List<RegistrationAnswer> result = new ArrayList<>();
        for (FormField f : fields) {
            List<String> vals = given.getOrDefault(f.getId(), List.of()).stream()
                    .filter(Objects::nonNull).map(String::trim).filter(s -> !s.isEmpty()).toList();
            if (vals.isEmpty()) {
                if (f.isRequired()) errors.put(f.getId().toString(), f.getLabel() + " is required");
                continue;
            }
            String err = validateValue(f, vals);
            if (err != null) {
                errors.put(f.getId().toString(), err);
                continue;
            }
            RegistrationAnswer a = new RegistrationAnswer();
            a.setFormFieldId(f.getId());
            a.setFieldLabel(f.getLabel());
            a.setAnswerValue(String.join(", ", vals));
            result.add(a);
        }
        if (!errors.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "Please correct the highlighted fields", errors);
        return result;
    }

    private String validateValue(FormField f, List<String> vals) {
        String label = f.getLabel();
        if (String.join(", ", vals).length() > 2000) return label + " is too long";
        if (f.getFieldType() != FieldType.CHECKBOX && vals.size() > 1) return label + " accepts a single value";
        String v = vals.get(0);
        return switch (f.getFieldType()) {
            case EMAIL -> EMAIL.matcher(v).matches() ? null : label + " must be a valid email address";
            case PHONE -> PHONE.matcher(v).matches() ? null : label + " must be a valid phone number";
            case NUMBER -> {
                try {
                    new BigDecimal(v);
                    yield null;
                } catch (NumberFormatException ex) {
                    yield label + " must be a number";
                }
            }
            case DATE -> {
                try {
                    LocalDate.parse(v);
                    yield null;
                } catch (DateTimeParseException ex) {
                    yield label + " must be a valid date";
                }
            }
            case DROPDOWN, RADIO -> Json.readList(f.getOptions(), String.class).contains(v) ? null : label + " has an invalid option";
            case CHECKBOX -> Json.readList(f.getOptions(), String.class).containsAll(vals) ? null : label + " has an invalid option";
            case TEXT, TEXTAREA -> null;
        };
    }

    public RegistrationService(EventRepository eventRepo, TicketCategoryRepository ticketRepo, FormFieldRepository fieldRepo, RegistrationRepository regRepo, RegistrationAnswerRepository answerRepo, RegistrationPolicy policy) { this.eventRepo = eventRepo; this.ticketRepo = ticketRepo; this.fieldRepo = fieldRepo; this.regRepo = regRepo; this.answerRepo = answerRepo; this.policy = policy; }
}
