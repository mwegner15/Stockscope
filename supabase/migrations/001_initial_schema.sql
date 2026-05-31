-- Enable UUID generation
create extension if not exists "pgcrypto";

-- Profiles (extends auth.users)
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text unique not null,
  avatar_url  text,
  created_at  timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Watchlist
create table public.watchlist (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  ticker      text not null,
  created_at  timestamptz default now(),
  unique (user_id, ticker)
);

alter table public.watchlist enable row level security;

create policy "Users can view their own watchlist"
  on public.watchlist for select using (auth.uid() = user_id);

create policy "Users can manage their own watchlist"
  on public.watchlist for all using (auth.uid() = user_id);

create index watchlist_user_idx on public.watchlist (user_id);

-- Forum posts
create table public.posts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  content     text not null check (char_length(content) <= 500),
  cashtags    text[] not null default '{}',
  likes       integer not null default 0,
  created_at  timestamptz default now()
);

alter table public.posts enable row level security;

create policy "Posts are viewable by everyone"
  on public.posts for select using (true);

create policy "Authenticated users can create posts"
  on public.posts for insert with check (auth.uid() = user_id);

create policy "Users can delete their own posts"
  on public.posts for delete using (auth.uid() = user_id);

create index posts_cashtags_idx on public.posts using gin (cashtags);
create index posts_created_at_idx on public.posts (created_at desc);

-- Post likes
create table public.post_likes (
  post_id    uuid references public.posts(id) on delete cascade,
  user_id    uuid references auth.users(id) on delete cascade,
  primary key (post_id, user_id)
);

alter table public.post_likes enable row level security;

create policy "Likes visible to all"
  on public.post_likes for select using (true);

create policy "Authenticated users can like"
  on public.post_likes for all using (auth.uid() = user_id);

-- Realtime: enable for posts table
alter publication supabase_realtime add table public.posts;
