-- Idempotent seed for official and discovery source locations. Entries remain on watch
-- until a human has reviewed the source and created a current-cycle opportunity.
insert into public.opportunity_sources
  (id, name, owner, source_url, source_role, regions, opportunity_types, notes, review_interval_days, status)
select id, name, owner, source_url, source_role, regions, opportunity_types, notes, review_interval_days, status
from jsonb_to_recordset($sources$
[]
$sources$::jsonb) as x(
  id text, name text, owner text, source_url text, source_role text,
  regions text[], opportunity_types text[], notes text, review_interval_days smallint, status text
)
on conflict (id) do nothing;
