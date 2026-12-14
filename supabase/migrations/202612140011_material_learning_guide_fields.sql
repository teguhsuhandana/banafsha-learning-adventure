alter table public.material_sources
  add column if not exists summary text not null default '',
  add column if not exists outline jsonb not null default '[]'::jsonb,
  add column if not exists learning_objectives jsonb not null default '[]'::jsonb,
  add column if not exists key_concepts jsonb not null default '[]'::jsonb,
  add column if not exists definitions jsonb not null default '[]'::jsonb,
  add column if not exists examples jsonb not null default '[]'::jsonb;

comment on column public.material_sources.extracted_text is 'Faithful extracted source text, reviewed by parent before use.';
comment on column public.material_sources.summary is 'AI-generated study summary grounded in extracted_text; requires parent review.';
comment on column public.material_sources.outline is 'Structured section outline with summaries and optional page references.';
