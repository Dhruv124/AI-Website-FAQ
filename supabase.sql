-- Enable pgvector
create extension if not exists vector;

-- Recreate embeddings table with correct schema
create table if not exists public.embeddings (
  id uuid primary key,
  url text not null,
  content text not null,
  embedding vector(1536) not null
);

-- Index for faster filtering by URL
create index if not exists embeddings_url_idx on public.embeddings (url);

-- Vector search RPC
create or replace function public.match_vectors(
  query_embedding vector(1536),
  match_threshold float default 0.7,
  match_count int default 5,
  filter_url text default null
)
returns table (
  id uuid,
  url text,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    e.id,
    e.url,
    e.content,
    1 - (e.embedding <=> query_embedding) as similarity
  from public.embeddings e
  where (filter_url is null or e.url = filter_url)
    and (1 - (e.embedding <=> query_embedding)) > match_threshold
  order by e.embedding <=> query_embedding
  limit match_count;
end;
$$ stable;
