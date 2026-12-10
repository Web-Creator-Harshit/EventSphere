package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.*;
import com.eventsphere.exception.ApiException;
import com.eventsphere.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ParticipantService {
    private final EventService eventService;
    private final RegistrationRepository regRepo;
    private final RegistrationAnswerRepository answerRepo;
    private final TicketCategoryRepository ticketRepo;
    private final FormFieldRepository fieldRepo;

    @Value("${app.timezone:Asia/Kolkata}")
    private String timezone;

    @Transactional(readOnly = true)
    public List<ParticipantDto> search(UUID eventId, String q, UUID ticketId, LocalDate from, LocalDate to) {
        eventService.getOwned(eventId);
        List<Registration> regs = findRegistrations(eventId, q, ticketId, from, to);
        return toDtos(eventId, regs);
    }

    @Transactional(readOnly = true)
    public ParticipantDto get(UUID eventId, UUID registrationId) {
        eventService.getOwned(eventId);
        Registration r = regRepo.findByIdAndEventId(registrationId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Participant not found"));
        return toDtos(eventId, List.of(r)).get(0);
    }

    @Transactional(readOnly = true)
    public byte[] exportCsv(UUID eventId, String q, UUID ticketId, LocalDate from, LocalDate to) {
        eventService.getOwned(eventId);
        List<FormField> fields = fieldRepo.findByEventIdOrderByDisplayOrderAsc(eventId);
        List<ParticipantDto> rows = toDtos(eventId, findRegistrations(eventId, q, ticketId, from, to));

        StringBuilder sb = new StringBuilder("\uFEFF");   // BOM so Excel opens UTF-8 correctly
        List<String> header = new ArrayList<>(List.of("Registration Number", "Name", "Email", "Phone", "Ticket", "Registered At"));
        fields.forEach(f -> header.add(f.getLabel()));
        sb.append(csvLine(header));
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        for (ParticipantDto p : rows) {
            List<String> line = new ArrayList<>(List.of(p.registrationNumber(), p.name(), p.email(),
                    p.phone() == null ? "" : p.phone(), p.ticketName(),
                    fmt.format(p.registeredAt().atZone(ZoneId.of(timezone)))));
            Map<String, String> byLabel = new HashMap<>();
            p.answers().forEach(a -> byLabel.put(a.label(), a.value()));
            fields.forEach(f -> line.add(byLabel.getOrDefault(f.getLabel(), "")));
            sb.append(csvLine(line));
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    // ------------------------------------------------------------------
    private List<Registration> findRegistrations(UUID eventId, String q, UUID ticketId, LocalDate from, LocalDate to) {
        ZoneId zone = ZoneId.of(timezone);
        Specification<Registration> spec = (root, cq, cb) -> {
            List<Predicate> p = new ArrayList<>();
            p.add(cb.equal(root.<UUID>get("eventId"), eventId));
            if (ticketId != null) p.add(cb.equal(root.<UUID>get("ticketCategoryId"), ticketId));
            if (from != null) p.add(cb.greaterThanOrEqualTo(root.<Instant>get("createdAt"), from.atStartOfDay(zone).toInstant()));
            if (to != null) p.add(cb.lessThan(root.<Instant>get("createdAt"), to.plusDays(1).atStartOfDay(zone).toInstant()));
            if (q != null && !q.isBlank()) {
                String like = "%" + q.trim().toLowerCase().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
                p.add(cb.or(
                        cb.like(cb.lower(root.<String>get("participantName")), like, '\\'),
                        cb.like(cb.lower(root.<String>get("participantEmail")), like, '\\'),
                        cb.like(cb.lower(root.<String>get("participantPhone")), like, '\\'),
                        cb.like(cb.lower(root.<String>get("registrationNumber")), like, '\\')));
            }
            return cb.and(p.toArray(new Predicate[0]));
        };
        return regRepo.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    private List<ParticipantDto> toDtos(UUID eventId, List<Registration> regs) {
        if (regs.isEmpty()) return List.of();
        Map<UUID, String> ticketNames = ticketRepo.findByEventIdOrderByCreatedAtAsc(eventId).stream()
                .collect(Collectors.toMap(TicketCategory::getId, TicketCategory::getName));
        Map<UUID, List<RegistrationAnswer>> answers = answerRepo
                .findByRegistrationIdIn(regs.stream().map(Registration::getId).toList()).stream()
                .collect(Collectors.groupingBy(RegistrationAnswer::getRegistrationId));
        return regs.stream().map(r -> new ParticipantDto(r.getId(), r.getRegistrationNumber(), r.getParticipantName(),
                r.getParticipantEmail(), r.getParticipantPhone(), ticketNames.getOrDefault(r.getTicketCategoryId(), ""),
                r.getCreatedAt(), answers.getOrDefault(r.getId(), List.of()).stream()
                        .map(a -> new AnswerDto(a.getFieldLabel(), a.getAnswerValue())).toList())).toList();
    }

    private static String csvLine(List<String> cells) {
        return cells.stream().map(ParticipantService::csvCell).collect(Collectors.joining(",")) + "\r\n";
    }

    /** Quotes the cell and neutralises spreadsheet formula injection (=, +, -, @ prefixes). */
    private static String csvCell(String v) {
        if (v == null) v = "";
        if (!v.isEmpty() && "=+-@\t\r".indexOf(v.charAt(0)) >= 0) v = "'" + v;
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }

    public ParticipantService(EventService eventService, RegistrationRepository regRepo, RegistrationAnswerRepository answerRepo, TicketCategoryRepository ticketRepo, FormFieldRepository fieldRepo) { this.eventService = eventService; this.regRepo = regRepo; this.answerRepo = answerRepo; this.ticketRepo = ticketRepo; this.fieldRepo = fieldRepo; }
}
