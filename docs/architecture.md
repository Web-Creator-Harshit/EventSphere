# Architecture

Modular monolith, three tiers.

```
React SPA (Vite, Tailwind)  --JSON/HTTPS-->  Spring Boot REST API  --JDBC-->  PostgreSQL
                                   |                                  (schema owned by Flyway)
                                   +-- JWT filter -> SecurityContext (principal = organizationId)
```

Backend layers: `controller -> service -> repository -> entity`, DTOs as Java records (`dto/Dtos.java`),
centralised errors (`exception/GlobalExceptionHandler`), security in `security/` + `config/SecurityConfig`.

## Key decisions
| Topic | Decision |
|---|---|
| Tenant isolation | `CurrentOrg.id()` comes only from the JWT. Every owned read goes through `EventService.getOwned(id)` = `findByIdAndOrganizationId`; foreign ids return 404. Sections, form fields, tickets, participants, stats, CSV all call it first. |
| Overbooking | `registration` locks the event row (`SELECT … FOR UPDATE`), re-checks status/dates/limits, then `UPDATE ticket_categories SET remaining = remaining - 1 WHERE id=? AND remaining > 0`. DB `CHECK (remaining_quantity >= 0)` is the last line of defence. |
| Dynamic form | `form_fields` rows per event; options stored as JSON text. Answers saved in `registration_answers` with a label snapshot so deleting a field never loses data. Backend re-validates every answer by type. |
| Core participant fields | Name + email (+ optional phone) are always collected (needed for search, e-mail and uniqueness); organisers add everything else. |
| Landing page | `event_sections` (type, title, content, JSON items, enabled, order) + appearance columns on `events` (template, colour, font, hero texts, banner). Public page renders them; owner preview uses `/api/events/{id}/preview`. |
| Public URL | Readable immutable slug, `/event/<slug>`. DRAFT events are 404 to visitors; CLOSED events show a "closed" notice. |
| Uploads | Local disk (`UPLOAD_DIR`), PNG/JPEG/WEBP/GIF only, 2 MB, server-generated filenames. |
| Time | Event/registration times are local date-times interpreted in `APP_TIMEZONE` (default Asia/Kolkata). |
