-- Run once after categories/subjects tables exist.
-- This keeps only the four requested courses and removes CEE English.

alter table public.categories add column if not exists tag text;
alter table public.categories add column if not exists description text;
alter table public.categories add column if not exists sort_order integer;

-- Remove CEE English subjects (and dependent chapters/questions through FK cascades).
delete from public.subjects s
using public.categories c
where s.category_id = c.id
  and lower(c.slug) = 'cee'
  and (
    lower(coalesce(s.slug, s.name)) = 'english'
    or lower(coalesce(s.name, s.slug)) like '%english%'
  );

-- Keep only the four final courses.
delete from public.categories
where lower(coalesce(slug, '')) not in ('class11', 'class12', 'cee', 'ioe');

insert into public.categories (slug, name, tag, description, sort_order)
values
  ('class11', 'Class 11 (+2)', 'Higher Secondary', 'Chapter-wise practice and school-exam preparation for Class 11 Science.', 1),
  ('class12', 'Class 12 (+2)', 'Higher Secondary', 'Board-style questions and revision for Class 12 Science.', 2),
  ('ioe', 'IOE Entrance', 'Engineering Entrance', 'Entrance-level practice for the Institute of Engineering.', 3),
  ('cee', 'CEE Entrance', 'Medical Entrance', 'Entrance-level practice for medical and health science programmes.', 4)
on conflict (slug) do update
set name = excluded.name,
    tag = excluded.tag,
    description = excluded.description,
    sort_order = excluded.sort_order;

-- Insert subjects for the four courses.
insert into public.subjects (category_id, slug, name, sort_order)
select c.id, s.slug, s.name, s.sort_order
from (
  values
    ('class11', 'physics', 'Physics', 1),
    ('class11', 'chemistry', 'Chemistry', 2),
    ('class11', 'math', 'Mathematics', 3),
    ('class11', 'biology', 'Biology', 4),
    ('class11', 'english', 'English', 5),
    ('class12', 'physics', 'Physics', 1),
    ('class12', 'chemistry', 'Chemistry', 2),
    ('class12', 'math', 'Mathematics', 3),
    ('class12', 'biology', 'Biology', 4),
    ('class12', 'english', 'English', 5),
    ('ioe', 'physics', 'Physics', 1),
    ('ioe', 'chemistry', 'Chemistry', 2),
    ('ioe', 'math', 'Mathematics', 3),
    ('ioe', 'english', 'English', 4),
    ('cee', 'physics', 'Physics', 1),
    ('cee', 'chemistry', 'Chemistry', 2),
    ('cee', 'biology', 'Biology', 3)
) as s(category_slug, slug, name, sort_order)
join public.categories c on c.slug = s.category_slug
on conflict (category_id, slug) do update
set name = excluded.name,
    sort_order = excluded.sort_order;

-- Ensure CEE English cannot remain under any naming variant.
delete from public.subjects s
using public.categories c
where s.category_id = c.id
  and lower(c.slug) = 'cee'
  and (
    lower(coalesce(s.slug, s.name)) = 'english'
    or lower(coalesce(s.name, s.slug)) like '%english%'
  );
