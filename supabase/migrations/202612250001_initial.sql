create extension if not exists "pgcrypto";

create type app_role as enum ('user', 'editor', 'admin');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  sort_order integer not null default 0
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  slug text not null,
  name text not null,
  sort_order integer not null default 0,
  unique(category_id, slug)
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  slug text not null,
  name text not null,
  sort_order integer not null default 0,
  unique(subject_id, slug)
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  legacy_id text not null unique,
  chapter_id uuid not null references public.chapters(id) on delete restrict,
  prompt text not null,
  passage text,
  explanation text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  question_type text not null default 'practice' check (question_type in ('practice', 'pyq')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label text not null,
  text text not null,
  position integer not null check (position between 0 and 3),
  is_correct boolean not null default false,
  unique(question_id, position)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role app_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  category_id uuid references public.categories(id),
  title text not null,
  mode text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  score numeric,
  total_marks numeric,
  duration_seconds integer,
  payload jsonb not null default '{}'::jsonb
);

create table public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.test_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  selected_option_id uuid references public.question_options(id),
  is_correct boolean,
  marks numeric not null default 0,
  answered_at timestamptz
);

create table public.saved_questions (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, question_id)
);

create table public.daily_practice (
  user_id uuid not null references auth.users(id) on delete cascade,
  practice_date date not null,
  category_id uuid references public.categories(id),
  payload jsonb not null default '{}'::jsonb,
  primary key(user_id, practice_date, category_id)
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text,
  event_type text not null,
  path text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.has_role(required text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and (
        (required = 'editor' and role in ('editor', 'admin'))
        or (required = 'admin' and role = 'admin')
        or (required = 'user' and role in ('user', 'editor', 'admin'))
      )
  );
$$;

alter table public.categories enable row level security;
alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.profiles enable row level security;
alter table public.test_attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.saved_questions enable row level security;
alter table public.daily_practice enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.analytics_events enable row level security;

create policy "public categories" on public.categories for select using (true);
create policy "public subjects" on public.subjects for select using (true);
create policy "public chapters" on public.chapters for select using (true);
create policy "published questions" on public.questions for select using (is_active);
create policy "published options" on public.question_options for select using (
  exists (select 1 from public.questions q where q.id = question_id and q.is_active)
);

create policy "editors manage categories" on public.categories for all using (public.has_role('editor')) with check (public.has_role('editor'));
create policy "editors manage subjects" on public.subjects for all using (public.has_role('editor')) with check (public.has_role('editor'));
create policy "editors manage chapters" on public.chapters for all using (public.has_role('editor')) with check (public.has_role('editor'));
create policy "editors manage questions" on public.questions for all using (public.has_role('editor')) with check (public.has_role('editor'));
create policy "editors manage options" on public.question_options for all using (public.has_role('editor')) with check (public.has_role('editor'));

create policy "users read own profile" on public.profiles for select using (id = auth.uid());
create policy "users update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "admin read profiles" on public.profiles for select using (public.has_role('admin'));
create policy "admin update profiles" on public.profiles for update using (public.has_role('admin')) with check (public.has_role('admin'));

create policy "users read own attempts" on public.test_attempts for select using (auth.uid() = user_id);
create policy "users create own attempts" on public.test_attempts for insert with check (auth.uid() = user_id);
create policy "users update own attempts" on public.test_attempts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "attempt answers own attempt" on public.attempt_answers for all using (
  exists (select 1 from public.test_attempts a where a.id = attempt_id and a.user_id = auth.uid())
) with check (
  exists (select 1 from public.test_attempts a where a.id = attempt_id and a.user_id = auth.uid())
);
create policy "saved questions own" on public.saved_questions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "daily practice own" on public.daily_practice for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "admin audit read" on public.admin_audit_logs for select using (public.has_role('admin'));
create policy "analytics insert" on public.analytics_events for insert with check (true);
create policy "admin analytics read" on public.analytics_events for select using (public.has_role('admin'));

create or replace view public.public_questions with (security_invoker=true) as
select q.legacy_id, q.prompt, q.passage, q.explanation, q.difficulty, q.question_type,
       ch.name as chapter, s.slug as subject_slug, c.slug as category_slug
from public.questions q
join public.chapters ch on ch.id = q.chapter_id
join public.subjects s on s.id = ch.subject_id
join public.categories c on c.id = s.category_id
where q.is_active;

create or replace view public.public_options with (security_invoker=true) as
select q.legacy_id as question_legacy_id, o.label, o.text, o.position
from public.question_options o
join public.questions q on q.id = o.question_id
where q.is_active;

grant usage on schema public to anon, authenticated;
grant select on public.public_questions, public.public_options to anon, authenticated;
grant select on public.categories, public.subjects, public.chapters, public.questions, public.question_options to anon, authenticated;
