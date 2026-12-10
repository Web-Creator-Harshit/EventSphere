# Database ER diagram

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ EVENTS : owns
  EVENTS ||--o{ EVENT_SECTIONS : has
  EVENTS ||--o{ FORM_FIELDS : has
  EVENTS ||--o{ TICKET_CATEGORIES : has
  EVENTS ||--o{ REGISTRATIONS : receives
  TICKET_CATEGORIES ||--o{ REGISTRATIONS : chosen_in
  REGISTRATIONS ||--o{ REGISTRATION_ANSWERS : contains
  FORM_FIELDS ||--o{ REGISTRATION_ANSWERS : answered_by
  ORGANIZATIONS { uuid id PK  string email UK  string password_hash }
  EVENTS { uuid id PK  uuid organization_id FK  string slug UK  string status  int max_registrations }
  EVENT_SECTIONS { uuid id PK  uuid event_id FK  string type  int display_order  bool enabled }
  FORM_FIELDS { uuid id PK  uuid event_id FK  string field_type  bool is_required  text options }
  TICKET_CATEGORIES { uuid id PK  uuid event_id FK  int total_quantity  int remaining_quantity }
  REGISTRATIONS { uuid id PK  uuid event_id FK  uuid ticket_category_id FK  string registration_number UK }
  REGISTRATION_ANSWERS { uuid id PK  uuid registration_id FK  uuid form_field_id FK  string field_label }
```
Why PostgreSQL: relational integrity (FKs, CHECK constraints, row locks) is exactly what capacity control needs.
Schema: `backend/src/main/resources/db/migration/V1__init_schema.sql`.
