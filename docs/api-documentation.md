# API (base: `/api`) — JSON. Protected = `Authorization: Bearer <jwt>`.
Errors: `{ "status": 400, "message": "...", "errors": { "field": "msg" } }`

## Auth
| Method | Path | Notes |
|---|---|---|
| POST | /auth/signup | name, email, phone?, password(8+), description?, logoUrl? -> `{token, organization}` |
| POST | /auth/login | email, password -> `{token, organization}` (401 on bad credentials) |
| GET/PUT | /org/me | protected profile |
| POST | /uploads | protected, multipart `file` (image ≤2 MB) -> `{url}` |

## Organizer (protected, own data only)
| Method | Path |
|---|---|
| GET | /dashboard |
| GET, POST | /events |
| GET, PUT | /events/{id} |
| DELETE | /events/{id}?force=true (needed when registrations exist) |
| POST | /events/{id}/publish · /unpublish · /close |
| GET | /events/{id}/preview · /stats |
| GET, PUT | /events/{id}/sections  (replace-all, list order = display order) |
| GET, PUT | /events/{id}/form-fields (upsert by id) |
| GET, POST | /events/{id}/tickets ; PUT, DELETE /events/{id}/tickets/{tid} |
| GET | /events/{id}/participants?q=&ticketId=&from=YYYY-MM-DD&to=YYYY-MM-DD |
| GET | /events/{id}/participants/{registrationId} · /participants/export (CSV) |

## Public (no auth)
| Method | Path |
|---|---|
| GET | /public/events |
| GET | /public/events/{slug} (event, sections, form, tickets, registrationOpen, closedReason) |
| POST | /public/events/{slug}/register `{ticketCategoryId, name, email, phone?, answers:[{fieldId, values:[]}]}` -> 201 `{registrationNumber,…}` |
| GET | /public/registrations/{number} (e-mail masked) |
