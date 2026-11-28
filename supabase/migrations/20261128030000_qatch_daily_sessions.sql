alter table public.game_sessions drop constraint if exists game_sessions_game_check;
alter table public.game_sessions add constraint game_sessions_game_check check (game in ('taza','feud','daily'));
alter table public.game_sessions add column if not exists daily_date date;
create index if not exists game_sessions_daily_idx on public.game_sessions(daily_date, score0 desc) where game = 'daily';
