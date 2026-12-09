---
title: Stoop Finds
date: 2026-11-20
type: website
---

A place to show off the best thing you found on the street and brought home. Post a photo with what it is, where you found it, how you got it home and what it would cost new. Then compare: heart your favorites, judge **face-offs** (two finds, you can only carry one home) and see who tops the **leaderboard** for face-off win rate, hearts and dollar value rescued.

**Tools:** plain HTML/CSS/JS, Google Fonts (Permanent Marker, Archivo), Supabase for shared storage. The eight example finds are hand-drawn SVG illustrations built in the page, so there are no image files.

**How ranking works:** face-off rank uses a padded win rate, (wins + 1) / (games + 2), so a find with one lucky vote can't jump to #1. Face-offs show finds with fewer votes more often so new posts get seen.

## Connecting Supabase (shared posts)

Until this is set up the site runs in **local mode**: everyone sees the eight example finds, and anything posted is saved only in that person's browser.

1. Create a free project at supabase.com.
2. Open **SQL Editor** and run:

```sql
create table finds (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 2 and 80),
  photo_url text not null check (photo_url like 'https://%.supabase.co/storage/v1/object/public/finds/%'),
  category text not null check (char_length(category) <= 30),
  spot text check (char_length(spot) <= 80),
  haul text check (char_length(haul) <= 40),
  value int check (value between 0 and 100000),
  story text check (char_length(story) <= 1000),
  handle text check (char_length(handle) <= 40),
  hearts int not null default 0,
  wins int not null default 0,
  losses int not null default 0,
  hidden boolean not null default false
);
alter table finds enable row level security;
create policy "read visible" on finds for select using (hidden = false);
create policy "anyone can post" on finds for insert
  with check (hidden = false and hearts = 0 and wins = 0 and losses = 0);

create function heart(find uuid) returns void language sql security definer set search_path = public as $$
  update finds set hearts = hearts + 1 where id = find and not hidden;
$$;
create function duel(winner uuid, loser uuid) returns void language sql security definer set search_path = public as $$
  update finds set wins = wins + 1 where id = winner and winner <> loser and not hidden;
  update finds set losses = losses + 1 where id = loser and winner <> loser and not hidden;
$$;
create function total_duels() returns bigint language sql security definer set search_path = public as $$
  select coalesce(sum(wins), 0) from finds;
$$;
grant execute on function heart(uuid), duel(uuid, uuid), total_duels() to anon;

insert into storage.buckets (id, name, public) values ('finds', 'finds', true);
create policy "anyone can upload finds" on storage.objects for insert to anon
  with check (bucket_id = 'finds');
```

3. **Project Settings → API**: copy the Project URL and the `anon` public key into `SUPABASE_URL` / `SUPABASE_KEY` near the top of the `<script>` in `site/index.html`. The anon key is meant to be public; the policies only let visitors read visible finds, add new ones, upload photos and add hearts or face-off votes (no edits or deletes).
4. To take a post down: in the Table Editor set its `hidden` to `true`.

Hearts are limited to one per find per browser, which is a soft limit, not a lock. Good enough for a fun community board.
