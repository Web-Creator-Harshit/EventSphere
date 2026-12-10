# EventSphere — Event Management & Registration Platform

Organizations sign up, create events, build a public landing page (sections, theme, preview), design a dynamic
registration form, define ticket categories with capacity, publish at `/event/<slug>`, collect registrations,
and manage participants (search, filter, CSV export) from a dashboard. All registrations are free (no payments).

## 1. Tech stack (and why)
| Layer | Choice | Reason |
|---|---|---|
| Frontend | React + Vite (JS), Tailwind CSS, React Router, Axios, React Hook Form + Zod, Recharts, Lucide | Fast dev, required stack; Zod schema is generated from the organiser's dynamic form |
| Backend | Java 17, Spring Boot 3, Spring Security + JWT (jjwt), Spring Data JPA, Flyway, Bean Validation, Lombok | Layered, testable, strong validation/security defaults |
| DB | PostgreSQL | Relational integrity, CHECK constraints and row locks for capacity control |
| Tests | JUnit 5 + Mockito (backend), Vitest (frontend) | |

## 2. Features
Done (code complete): org signup/login/logout/profile, org-isolated dashboard (totals, upcoming/past, recent), event CRUD with
banner/logo upload, landing-page builder (7 standard sections + highlights/custom, add/remove/reorder/show-hide, 2 layouts,
colour + font, preview), dynamic form builder (9 field types, options, required, presets), ticket categories + registration window
+ max limit, publish/unpublish/close, public listing + landing + registration, unique registration number, confirmation page,
confirmation e-mail (when SMTP set), participants search/filter/detail/CSV, per-event stats + charts, light/dark mode, responsive UI.
Skipped: admin panel, QR ticket, drag-and-drop, file-upload field. See `docs/acceptance-checklist.md` for the honest status.

## 3. Run locally (Windows PowerShell)
Verified-for environment: Java 26 (any 17-26 works), Maven 3.9.x, Node 24 / npm 11, **PostgreSQL 18 installed locally (service running on 5432)**.
Because PostgreSQL already uses port 5432, do NOT start the Docker database (`docker-compose.yml` is only for machines without PostgreSQL).

```powershell
# 1) Create the database once (enter your postgres password when asked)
psql -U postgres -h localhost -c "CREATE DATABASE eventsphere;"
#    (no psql in PATH? open pgAdmin -> right click Databases -> Create -> name: eventsphere)

# 2) Backend  (terminal 1)
cd backend
$env:DB_PASSWORD = "<your postgres password>"
$env:JWT_SECRET  = "replace-with-a-random-string-of-at-least-32-characters"
mvn test
mvn spring-boot:run          # http://localhost:8080  (Flyway creates the tables)

# 3) Frontend  (terminal 2)
cd frontend
copy .env.example .env
npm install
npm run dev                  # http://localhost:5173
npm test
```
Smoke test: sign up -> Create event -> Landing page tab -> Registration form tab -> Tickets tab (add one) -> Overview -> Publish ->
open the public link in a private window -> register -> Participants -> Export CSV.

Version notes: Spring Boot 3.5.7, bytecode target Java 17, Lombok removed (it breaks on JDK 26), `net.bytebuddy.experimental=true`
is set so Hibernate/Mockito accept a JDK newer than they know. JDK 21 LTS is the safer long-term choice if you can install it.

## 4. Environment variables
See `.env.example`. Never commit real values. `JWT_SECRET` has no default on purpose (backend refuses to start without it).

## 5. Test credentials
None are seeded. Create one at `/signup` (e.g. `demo@eventsphere.test` / `Demo@12345`) and put it here before submitting.

## 6. Assumptions
- Name + email are always collected; phone is an optional core field; organisers add other fields.
- Slug is set at creation and never changes (links must not break).
- Registrations are free; `price` exists but defaults to 0 and no payment is taken.
- Times are interpreted in `APP_TIMEZONE` (default Asia/Kolkata).
- Closed events remain viewable but cannot be registered for; draft events are hidden.

## 7. Docs
`docs/architecture.md`, `docs/database-er-diagram.md`, `docs/api-documentation.md`, `docs/acceptance-checklist.md`.

8. Demo URL
For Frontend: https://eventsphere-frontend-dt1p.onrender.com
For backend: https://eventsphere-backend-k6wo.onrender.com
