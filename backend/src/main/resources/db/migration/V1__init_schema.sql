-- EventSphere initial schema (PostgreSQL 13+, uses gen_random_uuid())

create table organizations (
    id            uuid primary key default gen_random_uuid(),
    name          varchar(150) not null,
    email         varchar(190) not null unique,
    phone         varchar(30),
    description   text,
    logo_url      varchar(500),
    password_hash varchar(100) not null,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

create table events (
    id                 uuid primary key default gen_random_uuid(),
    organization_id    uuid not null references organizations(id) on delete cascade,
    title              varchar(200) not null,
    slug               varchar(120) not null unique,
    description        text,
    category           varchar(80),
    mode               varchar(10)  not null default 'OFFLINE',
    venue              varchar(300),
    start_at           timestamp not null,
    end_at             timestamp not null,
    status             varchar(12)  not null default 'DRAFT',
    organizer_name     varchar(150),
    contact_email      varchar(190),
    contact_phone      varchar(30),
    banner_url         varchar(500),
    logo_url           varchar(500),
    registration_start timestamp,
    registration_end   timestamp,
    max_registrations  integer,
    template           varchar(20)  not null default 'MODERN',
    theme_color        varchar(9)   not null default '#4f46e5',
    font_family        varchar(40)  not null default 'Inter',
    hero_heading       varchar(200),
    hero_subheading    varchar(300),
    created_at         timestamptz not null default now(),
    updated_at         timestamptz not null default now(),
    constraint chk_events_dates  check (end_at >= start_at),
    constraint chk_events_status check (status in ('DRAFT','PUBLISHED','CLOSED')),
    constraint chk_events_mode   check (mode in ('ONLINE','OFFLINE')),
    constraint chk_events_max    check (max_registrations is null or max_registrations > 0)
);
create index idx_events_org_created on events (organization_id, created_at desc);
create index idx_events_status_start on events (status, start_at);

create table event_sections (
    id            uuid primary key default gen_random_uuid(),
    event_id      uuid not null references events(id) on delete cascade,
    type          varchar(20)  not null,
    title         varchar(200) not null,
    content       text,
    items         text,                       -- JSON array of {title, subtitle, text}
    enabled       boolean not null default true,
    display_order integer not null default 0,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);
create index idx_sections_event on event_sections (event_id, display_order);

create table form_fields (
    id            uuid primary key default gen_random_uuid(),
    event_id      uuid not null references events(id) on delete cascade,
    label         varchar(200) not null,
    field_type    varchar(20)  not null,
    is_required   boolean not null default false,
    options       text,                       -- JSON array of strings
    display_order integer not null default 0,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);
create index idx_form_fields_event on form_fields (event_id, display_order);

create table ticket_categories (
    id                 uuid primary key default gen_random_uuid(),
    event_id           uuid not null references events(id) on delete cascade,
    name               varchar(120) not null,
    description        varchar(500),
    price              numeric(10,2) not null default 0,
    total_quantity     integer not null,
    remaining_quantity integer not null,
    created_at         timestamptz not null default now(),
    updated_at         timestamptz not null default now(),
    constraint chk_ticket_total     check (total_quantity > 0),
    constraint chk_ticket_remaining check (remaining_quantity >= 0 and remaining_quantity <= total_quantity)
);
create index idx_tickets_event on ticket_categories (event_id);

create table registrations (
    id                 uuid primary key default gen_random_uuid(),
    event_id           uuid not null references events(id) on delete cascade,
    ticket_category_id uuid not null references ticket_categories(id),
    registration_number varchar(30) not null unique,
    participant_name   varchar(150) not null,
    participant_email  varchar(190) not null,
    participant_phone  varchar(30),
    created_at         timestamptz not null default now(),
    updated_at         timestamptz not null default now()
);
create index idx_reg_event_created on registrations (event_id, created_at desc);
create index idx_reg_ticket on registrations (ticket_category_id);

create table registration_answers (
    id              uuid primary key default gen_random_uuid(),
    registration_id uuid not null references registrations(id) on delete cascade,
    form_field_id   uuid references form_fields(id) on delete set null,
    field_label     varchar(200) not null,    -- snapshot, survives field deletion
    answer_value    text,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);
create index idx_answers_reg on registration_answers (registration_id);
