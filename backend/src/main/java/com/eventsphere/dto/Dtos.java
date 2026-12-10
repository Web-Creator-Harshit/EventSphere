package com.eventsphere.dto;

import com.eventsphere.entity.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/** All request/response payloads. Records keep the API contract in one readable place. */
public final class Dtos {
    private Dtos() {}

    public static final String PHONE_REGEX = "^([+]?[0-9\\s-]{7,15})?$";

    // ---------- auth / organisation ----------
    public record SignupRequest(
            @NotBlank @Size(max = 150) String name,
            @NotBlank @Email @Size(max = 190) String email,
            @Pattern(regexp = PHONE_REGEX, message = "Invalid phone number") String phone,
            @NotBlank @Size(min = 8, max = 72, message = "Password must be 8-72 characters") String password,
            @Size(max = 2000) String description,
            @Size(max = 500) String logoUrl) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record OrgDto(UUID id, String name, String email, String phone, String description, String logoUrl) {}

    public record AuthResponse(String token, OrgDto organization) {}

    public record OrgUpdateRequest(
            @NotBlank @Size(max = 150) String name,
            @Pattern(regexp = PHONE_REGEX, message = "Invalid phone number") String phone,
            @Size(max = 2000) String description,
            @Size(max = 500) String logoUrl) {}

    // ---------- events ----------
    public record EventRequest(
            @NotBlank @Size(max = 200) String title,
            @Pattern(regexp = "^([a-z0-9]+(-[a-z0-9]+)*)?$", message = "Use lowercase letters, numbers and hyphens") @Size(max = 100) String slug,
            @Size(max = 10000) String description,
            @Size(max = 80) String category,
            @NotNull EventMode mode,
            @Size(max = 300) String venue,
            @NotNull LocalDateTime startAt,
            @NotNull LocalDateTime endAt,
            @Size(max = 150) String organizerName,
            @Email @Size(max = 190) String contactEmail,
            @Pattern(regexp = PHONE_REGEX, message = "Invalid phone number") String contactPhone,
            @Size(max = 500) String bannerUrl,
            @Size(max = 500) String logoUrl,
            LocalDateTime registrationStart,
            LocalDateTime registrationEnd,
            @Min(1) Integer maxRegistrations,
            @Pattern(regexp = "^(MODERN|MINIMAL)?$", message = "Unknown template") String template,
            @Pattern(regexp = "^(#[0-9a-fA-F]{6})?$", message = "Use a hex colour like #4f46e5") String themeColor,
            @Pattern(regexp = "^([A-Za-z ]{1,40})?$", message = "Invalid font") String fontFamily,
            @Size(max = 200) String heroHeading,
            @Size(max = 300) String heroSubheading) {}

    public record EventDto(
            UUID id, String title, String slug, String description, String category, EventMode mode, String venue,
            LocalDateTime startAt, LocalDateTime endAt, EventStatus status, String organizerName, String contactEmail,
            String contactPhone, String bannerUrl, String logoUrl, LocalDateTime registrationStart,
            LocalDateTime registrationEnd, Integer maxRegistrations, String template, String themeColor,
            String fontFamily, String heroHeading, String heroSubheading, Instant createdAt, long registrationCount) {}

    // ---------- landing page sections ----------
    public record SectionItemDto(@Size(max = 200) String title, @Size(max = 200) String subtitle, @Size(max = 2000) String text) {}

    public record SectionDto(
            UUID id,
            @NotNull SectionType type,
            @NotBlank @Size(max = 200) String title,
            @Size(max = 10000) String content,
            @Valid @Size(max = 50) List<SectionItemDto> items,
            boolean enabled) {}

    public record SectionsRequest(@NotNull @Size(max = 30) @Valid List<SectionDto> sections) {}

    // ---------- form builder ----------
    public record FormFieldDto(
            UUID id,
            @NotBlank @Size(max = 200) String label,
            @NotNull FieldType fieldType,
            boolean required,
            @Size(max = 50) List<@Size(max = 200) String> options) {}

    public record FormFieldsRequest(@NotNull @Size(max = 40) @Valid List<FormFieldDto> fields) {}

    // ---------- tickets ----------
    public record TicketRequest(
            @NotBlank @Size(max = 120) String name,
            @Size(max = 500) String description,
            @DecimalMin("0") BigDecimal price,
            @Min(1) int totalQuantity) {}

    public record TicketDto(UUID id, String name, String description, BigDecimal price, int totalQuantity,
                            int remainingQuantity, long registeredCount) {}

    // ---------- registration ----------
    public record AnswerInput(UUID fieldId, List<@Size(max = 2000) String> values) {}

    public record RegisterRequest(
            @NotNull UUID ticketCategoryId,
            @NotBlank @Size(max = 150) String name,
            @NotBlank @Email @Size(max = 190) String email,
            @Pattern(regexp = PHONE_REGEX, message = "Invalid phone number") String phone,
            @Valid @Size(max = 60) List<AnswerInput> answers) {}

    public record RegistrationResponse(String registrationNumber, String eventTitle, String eventSlug,
                                       String participantName, String participantEmail, String ticketName,
                                       Instant registeredAt, LocalDateTime eventStartAt, String venue) {}

    // ---------- participants ----------
    public record AnswerDto(String label, String value) {}

    public record ParticipantDto(UUID id, String registrationNumber, String name, String email, String phone,
                                 String ticketName, Instant registeredAt, List<AnswerDto> answers) {}

    // ---------- public ----------
    public record PublicEventSummary(String slug, String title, String category, EventMode mode, String venue,
                                     LocalDateTime startAt, LocalDateTime endAt, String bannerUrl,
                                     String themeColor, String organizationName, EventStatus status) {}

    public record PublicEventDto(
            String slug, String title, String description, String category, EventMode mode, String venue,
            LocalDateTime startAt, LocalDateTime endAt, EventStatus status, String organizerName, String contactEmail,
            String contactPhone, String bannerUrl, String logoUrl, String template, String themeColor,
            String fontFamily, String heroHeading, String heroSubheading, String organizationName,
            String organizationLogoUrl, LocalDateTime registrationStart, LocalDateTime registrationEnd,
            boolean registrationOpen, String closedReason, int seatsRemaining,
            List<SectionDto> sections, List<FormFieldDto> formFields, List<TicketDto> tickets) {}

    // ---------- analytics ----------
    public record TicketStat(String name, int totalQuantity, int remainingQuantity, long registered) {}
    public record DayCount(LocalDate date, long count) {}
    public record EventStatsDto(long totalRegistrations, int seatsRemaining, List<TicketStat> perTicket, List<DayCount> overTime) {}

    public record EventCount(UUID eventId, String title, long registrations) {}
    public record RecentRegistration(String participantName, String eventTitle, String registrationNumber, Instant registeredAt) {}
    public record DashboardDto(long totalEvents, long publishedEvents, long totalRegistrations, long upcomingEvents,
                               long pastEvents, List<EventCount> registrationsPerEvent,
                               List<RecentRegistration> recentRegistrations, List<EventDto> upcoming, List<EventDto> past) {}
}
