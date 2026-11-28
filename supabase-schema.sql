-- Campus Buddy — Supabase PostgreSQL Schema & Row-Level Security (RLS)

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  role text not null default 'student' check (role in ('student', 'club_rep', 'admin')),
  department text default 'CSE',
  semester text default 'Sem 4',
  interests text[] default '{}',
  avatar_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Subjects & Smart Timetable
create table if not exists public.subjects (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  code text default 'SUB',
  name text not null,
  faculty text default '',
  room text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.class_slots (
  id bigint generated always as identity primary key,
  subject_id bigint not null references public.subjects(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  slot_kind text not null default 'Lecture' check (slot_kind in ('Lecture', 'Lab'))
);

-- 3. Manual Attendance Logs
create table if not exists public.attendance_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id bigint not null references public.subjects(id) on delete cascade,
  class_date date not null,
  present boolean not null,
  created_at timestamptz not null default now()
);

-- 4. Events & Registrations
create table if not exists public.events (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null,
  event_date date not null,
  event_time time not null,
  deadline date not null,
  venue text not null,
  description text not null,
  image_url text,
  approved boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  event_id bigint not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (event_id, user_id)
);

-- 5. Lost & Found (no public phone numbers)
create table if not exists public.lost_found_items (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('lost', 'found')),
  category text not null,
  title text not null,
  description text not null,
  location text not null,
  item_date date not null,
  image_url text,
  status text not null default 'open' check (status in ('open', 'claimed', 'recovered')),
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Study Material Hub (admin approval required)
create table if not exists public.study_materials (
  id bigint generated always as identity primary key,
  semester text not null,
  resource_type text not null,
  subject text not null,
  title text not null,
  file_url text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 7. Clubs & Updates
create table if not exists public.clubs (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  meetup text not null,
  description text not null
);

create table if not exists public.club_updates (
  id bigint generated always as identity primary key,
  club_id bigint not null references public.clubs(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  title text not null,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- 8. Student Marketplace & Reports
create table if not exists public.marketplace_listings (
  id bigint generated always as identity primary key,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null,
  mode text not null check (mode in ('Sell', 'Exchange', 'Free')),
  price numeric default 0,
  exchange_for text default '',
  pickup_spot text not null,
  description text not null,
  image_url text,
  reports int not null default 0,
  created_at timestamptz not null default now()
);

-- 9. Safe Relay Messages (Lost & Found + Marketplace)
create table if not exists public.safe_messages (
  id bigint generated always as identity primary key,
  scope text not null check (scope in ('lost_found', 'marketplace')),
  item_id bigint not null,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

-- 10. Campus Voice (Feedback & Polls)
create table if not exists public.suggestions (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete set null,
  anonymous boolean not null default false,
  category text not null,
  title text not null,
  body text not null,
  status text not null default 'Under Review',
  votes int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.polls (
  id bigint generated always as identity primary key,
  question text not null,
  options jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_votes (
  poll_id bigint not null references public.polls(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  option_id text not null,
  primary key (poll_id, user_id)
);

-- 11. Announcements & Notifications
create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  kind text not null default 'Notice',
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null,
  read boolean not null default false,
  link text default 'dash',
  created_at timestamptz not null default now()
);

-- Helper: check admin role
create or replace function public.is_admin()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin' and active = true
  );
$$;

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.class_slots enable row level security;
alter table public.attendance_logs enable row level security;
alter table public.events enable row level security;
alter table public.lost_found_items enable row level security;
alter table public.study_materials enable row level security;
alter table public.club_updates enable row level security;
alter table public.marketplace_listings enable row level security;
alter table public.safe_messages enable row level security;
alter table public.suggestions enable row level security;
alter table public.notifications enable row level security;

-- Core RLS Policies
create policy "Users view own profile or admins view all" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Admins manage profiles" on public.profiles
  for all using (public.is_admin());

create policy "Own subjects" on public.subjects for all using (auth.uid() = user_id);
create policy "Own attendance" on public.attendance_logs for all using (auth.uid() = user_id);
create policy "Own notifications" on public.notifications for all using (auth.uid() = user_id);

create policy "View approved events" on public.events for select using (approved = true or created_by = auth.uid() or public.is_admin());
create policy "Authenticated submit events" on public.events for insert with check (auth.uid() is not null);
create policy "Admin manage events" on public.events for all using (public.is_admin());

create policy "View approved study materials" on public.study_materials for select using (status = 'approved' or uploaded_by = auth.uid() or public.is_admin());
create policy "Submit study materials" on public.study_materials for insert with check (auth.uid() is not null);
create policy "Admin approve materials" on public.study_materials for all using (public.is_admin());

create policy "View approved club updates" on public.club_updates for select using (status = 'approved' or author_id = auth.uid() or public.is_admin());
create policy "Admin manage club updates" on public.club_updates for all using (public.is_admin());

create policy "Authenticated view marketplace" on public.marketplace_listings for select using (auth.uid() is not null);
create policy "Seller or admin manage marketplace" on public.marketplace_listings for all using (auth.uid() = seller_id or public.is_admin());

-- Storage Bucket for Campus Uploads (avatars, lost & found photos, marketplace images)
insert into storage.buckets (id, name, public) values ('campus-uploads', 'campus-uploads', true)
on conflict (id) do nothing;
