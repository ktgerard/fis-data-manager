-- FIS Phase 2C patch 003
-- Fix shared immutable-ID trigger so HeadDB updates do not reference SpecID
-- and ClubSpecsDB updates do not reference HeadID-only ID fields.

create or replace function public.fis_prevent_id_change()
returns trigger
language plpgsql
as $$
begin
  if tg_table_name = 'HeadDB' then
    if (to_jsonb(new) ->> 'HeadID') is distinct from (to_jsonb(old) ->> 'HeadID') then
      raise exception 'HeadID is immutable. Create a new record and deactivate the old one.';
    end if;
  elsif tg_table_name = 'ClubSpecsDB' then
    if (to_jsonb(new) ->> 'SpecID') is distinct from (to_jsonb(old) ->> 'SpecID') then
      raise exception 'SpecID is immutable. Create a new record and deactivate the old logical record.';
    end if;
  end if;

  return new;
end;
$$;
