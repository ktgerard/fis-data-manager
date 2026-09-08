-- FIS Phase 2C patch 005
-- Data Manager v0.3.0: ShaftFamilyDB + OEM_Shaft_XRef.
-- Run after 004_add_shaftdb.sql and before importing the two v0.3.0 seed CSVs.

create table if not exists public."ShaftFamilyDB" (
  "ShaftFamilyID" text primary key,
  "CanonicalShaftFamilyID" text,
  "OEM" text not null,
  "Series" text,
  "FamilyName" text not null,
  "Material" text,
  "HasDetailedShaftDBRecord" integer not null default 0 check ("HasDetailedShaftDBRecord" in (0,1)),
  "ShaftDBRecordCount" integer not null default 0 check ("ShaftDBRecordCount" >= 0),
  "ReferenceOnlyFlag" integer not null default 1 check ("ReferenceOnlyFlag" in (0,1)),
  "ClubTypes" text,
  "SourceStatus" text,
  "Notes" text,
  "CreatedAt" timestamptz not null default now(),
  "UpdatedAt" timestamptz not null default now()
);
create index if not exists "ShaftFamilyDB_oem_idx" on public."ShaftFamilyDB" ("OEM","Series","FamilyName");
create index if not exists "ShaftFamilyDB_canonical_idx" on public."ShaftFamilyDB" ("CanonicalShaftFamilyID");

create table if not exists public."OEM_Shaft_XRef" (
  "XRefID" text primary key,
  "HeadID" text not null references public."HeadDB"("HeadID") on update restrict on delete restrict,
  "ShaftFamilyID" text not null references public."ShaftFamilyDB"("ShaftFamilyID") on update restrict on delete restrict,
  "Material" text,
  "OfferingType" text,
  "DisplayOrder" integer,
  "MPFCode" text,
  "ReplacementFamily" text,
  "SourceDocument" text,
  "SourcePage" text,
  "Confidence" text,
  "Notes" text,
  "SourceRowCount" integer,
  "CreatedAt" timestamptz not null default now(),
  "UpdatedAt" timestamptz not null default now()
);
create index if not exists "OEM_Shaft_XRef_head_idx" on public."OEM_Shaft_XRef" ("HeadID");
create index if not exists "OEM_Shaft_XRef_family_idx" on public."OEM_Shaft_XRef" ("ShaftFamilyID");
create index if not exists "OEM_Shaft_XRef_head_family_idx" on public."OEM_Shaft_XRef" ("HeadID","ShaftFamilyID");

drop trigger if exists "ShaftFamilyDB_set_updated_at" on public."ShaftFamilyDB";
create trigger "ShaftFamilyDB_set_updated_at" before update on public."ShaftFamilyDB" for each row execute function public.fis_set_updated_at();
drop trigger if exists "OEM_Shaft_XRef_set_updated_at" on public."OEM_Shaft_XRef";
create trigger "OEM_Shaft_XRef_set_updated_at" before update on public."OEM_Shaft_XRef" for each row execute function public.fis_set_updated_at();

create or replace function public.fis_prevent_id_change() returns trigger language plpgsql as $$
begin
  if tg_table_name = 'HeadDB' and (to_jsonb(new)->>'HeadID') is distinct from (to_jsonb(old)->>'HeadID') then raise exception 'HeadID is immutable.'; end if;
  if tg_table_name = 'ClubSpecsDB' and (to_jsonb(new)->>'SpecID') is distinct from (to_jsonb(old)->>'SpecID') then raise exception 'SpecID is immutable.'; end if;
  if tg_table_name = 'ShaftDB' and (to_jsonb(new)->>'ShaftID') is distinct from (to_jsonb(old)->>'ShaftID') then raise exception 'ShaftID is immutable.'; end if;
  if tg_table_name = 'ShaftFamilyDB' and (to_jsonb(new)->>'ShaftFamilyID') is distinct from (to_jsonb(old)->>'ShaftFamilyID') then raise exception 'ShaftFamilyID is immutable.'; end if;
  if tg_table_name = 'OEM_Shaft_XRef' and (to_jsonb(new)->>'XRefID') is distinct from (to_jsonb(old)->>'XRefID') then raise exception 'XRefID is immutable.'; end if;
  return new;
end; $$;

drop trigger if exists "ShaftFamilyDB_immutable_id" on public."ShaftFamilyDB";
create trigger "ShaftFamilyDB_immutable_id" before update on public."ShaftFamilyDB" for each row execute function public.fis_prevent_id_change();
drop trigger if exists "OEM_Shaft_XRef_immutable_id" on public."OEM_Shaft_XRef";
create trigger "OEM_Shaft_XRef_immutable_id" before update on public."OEM_Shaft_XRef" for each row execute function public.fis_prevent_id_change();

alter table public."ShaftFamilyDB" enable row level security;
alter table public."OEM_Shaft_XRef" enable row level security;
revoke all on table public."ShaftFamilyDB", public."OEM_Shaft_XRef" from anon, authenticated;
grant select, insert, update, delete on table public."ShaftFamilyDB", public."OEM_Shaft_XRef" to authenticated;
drop policy if exists "FIS authenticated ShaftFamilyDB admin" on public."ShaftFamilyDB";
create policy "FIS authenticated ShaftFamilyDB admin" on public."ShaftFamilyDB" for all to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
drop policy if exists "FIS authenticated OEM Shaft XRef admin" on public."OEM_Shaft_XRef";
create policy "FIS authenticated OEM Shaft XRef admin" on public."OEM_Shaft_XRef" for all to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);

-- Deliberately no FK from ShaftDB.FamilyID to ShaftFamilyDB yet.
-- Import the reconciled family seed first; after validation this can be added in the Data Quality phase.
