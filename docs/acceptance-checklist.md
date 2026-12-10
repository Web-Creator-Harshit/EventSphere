# Final Acceptance Checklist (honest status)

Legend: **PASS** = I ran it and it worked. **NOT VERIFIED** = implemented, but not executed (the build sandbox had no Maven Central / PostgreSQL). Run the steps in README §3 and update this column yourself before submitting.

| ID | Requirement | Status |
|---|---|---|
| AC-01 | Frontend starts / builds | PASS (`npm run build` ok, 4 unit tests pass) |
| AC-02 | Backend starts + migrations run | NOT VERIFIED |
| AC-03 | Org signup | NOT VERIFIED |
| AC-04 | Login + JWT | NOT VERIFIED (JWT unit tests written, not run) |
| AC-05 | Org data isolation | NOT VERIFIED (design: all owned access via `getOwned`) |
| AC-06 | Event CRUD | NOT VERIFIED |
| AC-07 | Publish / Unpublish / Close | NOT VERIFIED |
| AC-08 | Public listing + detail | NOT VERIFIED |
| AC-09 | Dynamic form | NOT VERIFIED (client schema tests PASS) |
| AC-10 | Tickets + capacity | NOT VERIFIED |
| AC-11 | End-to-end registration + confirmation | NOT VERIFIED |
| AC-12 | Overbooking prevention | NOT VERIFIED (row lock + atomic update + CHECK; Mockito test written, not run) |
| AC-13 | Participants search/filter | NOT VERIFIED |
| AC-14 | CSV export | NOT VERIFIED |
| AC-15 | Dashboard real analytics | NOT VERIFIED |
| AC-16 | Light/Dark mode | NOT VERIFIED (builds; not visually checked) |
| AC-17 | Responsive | NOT VERIFIED |
| AC-18 | README + docs | PASS |
| AC-19 | No secrets in Git | PASS (.env ignored, no defaults for JWT secret) |
| Bonus | Admin panel, QR ticket, drag-and-drop, file-upload field | NOT IMPLEMENTED |
| Core | Confirmation e-mail | IMPLEMENTED, NOT VERIFIED (needs SMTP env vars) |

## Known limitations
- Backend was written without being compiled here (no Maven Central access in the build sandbox; only a syntax-level javac check and an entity compile against stubs were run): expect to fix a few compile/runtime errors on first run.
- No rate limiting / CAPTCHA on public registration. No duplicate-email check per event.
- Uploads use local disk: on free hosts (Render) they vanish on redeploy; use Cloudinary/S3 for production.
- Participants are loaded without pagination (fine for hundreds, not tens of thousands).
- Name/email/phone are fixed core fields, not removable from the form.
- Redux Toolkit not used (React Context is enough); no component tests beyond the form schema.
