-- Adds guest messages and song uploads. Run after 0001_init.sql.
-- Safe to run more than once, and on a database that already has invitations.

alter table public.rsvps add column if not exists message  text    not null default '' check (char_length(message) <= 300);
alter table public.rsvps add column if not exists approved boolean not null default false;

update storage.buckets
   set file_size_limit = 8388608,
       allowed_mime_types = array['image/jpeg', 'audio/mpeg', 'audio/mp4']
 where id = 'invitation-photos';
