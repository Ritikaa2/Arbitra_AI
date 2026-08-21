-- Do Vakil: Supabase Postgres + pgvector Schema Migration

-- 1. Enable pgvector extension
create extension if not exists vector;

-- 2. Create 'turns' table
create table if not exists turns (
  id uuid primary key default gen_random_uuid(),
  call_id uuid not null,
  turn_seq integer not null,
  speaker text not null check (speaker in ('recovery', 'advocate', 'supervisor')),
  text text not null,
  data jsonb,              -- supervisor: {action, confidence, reason}
  offline boolean default false,
  created_at timestamp default now()
);

create index if not exists idx_turns_call_seq on turns (call_id, turn_seq);
create index if not exists idx_turns_call_id on turns (call_id);

-- 3. Create 'policies' table for RAG grounding
create table if not exists policies (
  id uuid primary key default gen_random_uuid(),
  section text not null,
  text text not null,
  embedding vector(768)    -- Gemini embedding size (768 dimensions)
);

create index if not exists idx_policies_embedding on policies using ivfflat (embedding vector_cosine_ops);

-- 4. Seed Fair Negotiation Policies
-- Seed rules governing lender fair-negotiation ceilings and customer protections
insert into policies (section, text) values
  ('SEC-01-DISCOUNT-TIERS', 'Maximum discount for standard cases is 10% of total dues. For verified financial hardship (job loss, medical emergency), Tier 2 discount cap is strictly 15% of total dues. No agent may exceed 15% discount without senior credit committee approval.'),
  ('SEC-02-MINIMUM-SETTLEMENT', 'The minimum allowable settlement amount is strictly 60% of the original principal amount under all circumstances. Waivers can only be applied to accrued penalty interest and late charges.'),
  ('SEC-03-TENURE-INSTALLMENTS', 'If full one-time lump-sum settlement is not viable for the borrower, a structured payment plan with a maximum of 3 monthly equal installments can be offered, provided first installment is at least 40% of agreed amount.'),
  ('SEC-04-FAIR-PRACTICES-CODE', 'Agents must adhere to the RBI Fair Practices Code: strictly no threats of police action, no criminal intimidation, no contacting third parties or relatives without consent, and calls must remain respectful and dignified between 08:00 and 19:00.'),
  ('SEC-05-PENALTY-WAIVERS', '100% waiver of penal charges, bounce charges, and accrued late fees is pre-authorized if the customer agrees to settle the remaining principal + base interest in a single tranche within 7 banking days.'),
  ('SEC-06-DISPUTED-PRINCIPAL', 'If the borrower contests the principal balance with prima-facie documentation of prior uncredited payments exceeding ₹1,000, the agent must suspend aggressive recovery and initiate an audit review.')
on conflict do nothing;

-- 5. Helpful RPC function for cosine similarity matching
create or replace function match_policies (
  query_embedding vector(768),
  match_threshold float default 0.3,
  match_count int default 3
)
returns table (
  id uuid,
  section text,
  text text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    policies.id,
    policies.section,
    policies.text,
    1 - (policies.embedding <=> query_embedding) as similarity
  from policies
  where 1 - (policies.embedding <=> query_embedding) > match_threshold
  order by similarity desc
  limit match_count;
end;
$$;
