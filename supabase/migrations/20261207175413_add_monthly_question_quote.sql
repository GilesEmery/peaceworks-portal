-- Keep quotations separate from the opening reflection without changing existing content.
alter table public.monthly_questions
  add column if not exists quote text;

comment on column public.monthly_questions.quote is
  'Optional quotation and attribution displayed in italics before the opening reflection.';
