-- FIS Phase 2C: HeadDB + ClubSpecsDB
-- Run in Supabase SQL Editor on a new project.
-- Uses exact FIS column names so CSV round-trips do not rename fields.

create table if not exists public."HeadDB" (
  "HeadID" text primary key,
  "OEM" text not null,
  "OEMCode" text,
  "Model" text not null,
  "ModelCode" text,
  "Variant" text,
  "VariantCode" text,
  "ReleaseYear" smallint not null check ("ReleaseYear" between 1900 and 2100),
  "EndYear" smallint check ("EndYear" is null or "EndYear" between 1900 and 2100),
  "CurrentFlag" smallint not null default 1 check ("CurrentFlag" in (0,1)),
  "RecordStatus" text not null default 'Active',
  "ClubType" text not null check ("ClubType" in ('Driver','Fairway','Hybrid','Iron','Wedge','Putter')),
  "ModelCategory" text,
  "Gender" text,
  "Dexterity" text,
  "Construction" text,
  "FaceTech" text,
  "CoreTech" text,
  "HoselType" text,
  "HoselSizeDefault" numeric(5,3) check ("HoselSizeDefault" is null or "HoselSizeDefault" in (0.335,0.350,0.355,0.370)),
  "AdapterFamily" text,
  "BendRisk" text,
  "BendNotes" text,
  "LoftStructure" text,
  "LaunchProfile" text,
  "SpinProfile" text,
  "ForgivenessLevel" text,
  "OffsetProfile" text,
  "ToplineProfile" text,
  "SoleProfile" text,
  "TargetPlayer" text,
  "SourceStatus" text,
  "Notes" text,
  "SpecMatrixCompleteFlag" text check ("SpecMatrixCompleteFlag" is null or "SpecMatrixCompleteFlag" in ('Y','N')),
  "DataCompletenessScore" smallint check ("DataCompletenessScore" is null or "DataCompletenessScore" between 0 and 100),
  "ReferenceTier" text,
  "VisibleByDefaultFlag" text,
  "IdentificationConfidence" text,
  "HistoricalSourceRowCount" integer check ("HistoricalSourceRowCount" is null or "HistoricalSourceRowCount" >= 0),
  "HoselEvidenceStatus" text,
  "CreatedAt" timestamptz not null default now(),
  "UpdatedAt" timestamptz not null default now()
);

create table if not exists public."ClubSpecsDB" (
  "SpecID" text primary key,
  "HeadID" text not null references public."HeadDB"("HeadID") on update restrict on delete restrict,
  "Club" text not null,
  "ClubSort" numeric(8,3),
  "GrindSort" text,
  "Loft" numeric(8,3),
  "Lie" text,
  "Length" text,
  "SwingWeight" text,
  "Bounce" text,
  "Offset" text,
  "HoselSize" numeric(5,3) check ("HoselSize" is null or "HoselSize" in (0.335,0.350,0.355,0.370)),
  "Dexterity" text,
  "ShaftLengthRaw" text,
  "SourceStatus" text,
  "Notes" text,
  "SpecMatrixCompleteFlag" text check ("SpecMatrixCompleteFlag" is null or "SpecMatrixCompleteFlag" in ('Y','N')),
  "DataCompletenessScore" smallint check ("DataCompletenessScore" is null or "DataCompletenessScore" between 0 and 100),
  "CreatedAt" timestamptz not null default now(),
  "UpdatedAt" timestamptz not null default now(),
  constraint "SpecID_head_prefix" check ("SpecID" like "HeadID" || '|%')
);

create index if not exists "HeadDB_oem_model_idx" on public."HeadDB" ("OEM", "Model");
create index if not exists "HeadDB_clubtype_year_idx" on public."HeadDB" ("ClubType", "ReleaseYear" desc);
create index if not exists "HeadDB_current_idx" on public."HeadDB" ("CurrentFlag");
create index if not exists "ClubSpecsDB_head_idx" on public."ClubSpecsDB" ("HeadID");
create index if not exists "ClubSpecsDB_club_idx" on public."ClubSpecsDB" ("Club");

create or replace function public.fis_set_updated_at()
returns trigger language plpgsql as $$
begin
  new."UpdatedAt" = now();
  return new;
end;
$$;

drop trigger if exists "HeadDB_set_updated_at" on public."HeadDB";
create trigger "HeadDB_set_updated_at"
before update on public."HeadDB"
for each row execute function public.fis_set_updated_at();

drop trigger if exists "ClubSpecsDB_set_updated_at" on public."ClubSpecsDB";
create trigger "ClubSpecsDB_set_updated_at"
before update on public."ClubSpecsDB"
for each row execute function public.fis_set_updated_at();

-- IDs are intentionally immutable. Existing FIS PWAs depend on stable HeadID/SpecID values.
create or replace function public.fis_prevent_id_change()
returns trigger language plpgsql as $$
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

drop trigger if exists "HeadDB_immutable_id" on public."HeadDB";
create trigger "HeadDB_immutable_id"
before update on public."HeadDB"
for each row execute function public.fis_prevent_id_change();

drop trigger if exists "ClubSpecsDB_immutable_id" on public."ClubSpecsDB";
create trigger "ClubSpecsDB_immutable_id"
before update on public."ClubSpecsDB"
for each row execute function public.fis_prevent_id_change();

-- Data API security: no anonymous data access; signed-in users can administer.
-- For the first personal/admin implementation, disable public sign-ups in Supabase Auth
-- and create only the intended administrator account(s).
alter table public."HeadDB" enable row level security;
alter table public."ClubSpecsDB" enable row level security;

revoke all on table public."HeadDB" from anon, authenticated;
revoke all on table public."ClubSpecsDB" from anon, authenticated;
grant select, insert, update, delete on table public."HeadDB" to authenticated;
grant select, insert, update, delete on table public."ClubSpecsDB" to authenticated;

drop policy if exists "FIS authenticated HeadDB admin" on public."HeadDB";
create policy "FIS authenticated HeadDB admin"
on public."HeadDB" for all to authenticated
using ((select auth.uid()) is not null)
with check ((select auth.uid()) is not null);

drop policy if exists "FIS authenticated ClubSpecsDB admin" on public."ClubSpecsDB";
create policy "FIS authenticated ClubSpecsDB admin"
on public."ClubSpecsDB" for all to authenticated
using ((select auth.uid()) is not null)
with check ((select auth.uid()) is not null);
