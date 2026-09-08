-- FIS Phase 2C patch 004
-- Add ShaftDB using the exact 90-column schema from the current SRT source.
-- Run once in Supabase SQL Editor before deploying Data Manager v0.2.0.

create table if not exists public."ShaftDB" (
  "ShaftID" text primary key,
  "VariantID" text,
  "FamilyID" text not null,
  "OEM" text not null,
  "Series" text,
  "Model" text not null,
  "Variant" text,
  "DisplayName" text,
  "YearStart" smallint check ("YearStart" is null or "YearStart" between 1900 and 2100),
  "YearEnd" smallint check ("YearEnd" is null or "YearEnd" between 1900 and 2100),
  "ClubType" text not null,
  "Material" text not null,
  "Weight_g" numeric(8,3) not null,
  "WeightClass" text,
  "Flex" text,
  "FlexNum" numeric(10,3),
  "Torque" text,
  "Launch" text,
  "LaunchNum" numeric(10,3),
  "Spin" text,
  "SpinNum" numeric(10,3),
  "TipSize" numeric(6,3) check ("TipSize" is null or "TipSize" > 0),
  "Profile" text,
  "CurrentFlag" integer not null default 1 check ("CurrentFlag" in (0,1)),
  "RecordStatus" text not null,
  "RetailVerified" text,
  "RetailCount" integer,
  "ManufacturerMSRP" numeric(10,2),
  "PGATSS" text,
  "GolfWorks" text,
  "SwingScience" text,
  "GolfShaftsAmerica" text,
  "RetailVerified2" text,
  "RetailCount2" integer,
  "AvailabilityMatrixNotes" text,
  "Price_PGATSS" numeric(10,2),
  "Price_GolfWorks" numeric(10,2),
  "PrimaryRetailURL" text,
  "SecondaryRetailURL" text,
  "IntelligenceSummary" text,
  "SourceURL" text,
  "SourceStatus" text,
  "BatchID" text,
  "Timestamp" text,
  "CSVSource" text,
  "AvailabilityText" text,
  "EnrichmentNote" text,
  "SuggestedShaftID" text,
  "ContinuityMatchStatus" text,
  "MatchedLegacyShaftID" text,
  "SourceSystem" text,
  "OEMRaw" text,
  "SeriesRaw" text,
  "ShaftNameRaw" text,
  "FlexRaw" text,
  "FlexNormalized" text,
  "TorqueRaw" text,
  "TorqueNormalized" text,
  "TipSizeRaw" text,
  "Price_GolfWorks_Raw" text,
  "Code" text,
  "CatalogGroup" text,
  "SourcePage" text,
  "ParseBlock" text,
  "ParseConfidence" text,
  "SpinNumScoringInferred" text,
  "SpinInferenceNote" text,
  "PGA_TS_Web" text,
  "PGA_TS_WebVisible" text,
  "PGA_TS_Custom" text,
  "PGA_TS_FitGo" text,
  "PGA_TS_ServiceDeskOrderable" text,
  "GolfWorks_Web" text,
  "SwingScience_Web" text,
  "OEM_Direct" text,
  "VendorSpecialOrder" text,
  "ProcurementPath" text,
  "AvailabilityConfidence" text,
  "AvailabilityNote" text,
  "LegacyFlag" text,
  "LegacyStatus" text,
  "SuccessorLine" text,
  "ComparableModernProfiles" text,
  "OEMStockFrequency" text,
  "TourEra" text,
  "Confidence" text,
  "TorqueMin" numeric(10,3),
  "TorqueMax" numeric(10,3),
  "TorqueNormalizeMethod" text,
  "SpinInferenceConfidence" text,
  "CreatedAt" timestamptz not null default now(),
  "UpdatedAt" timestamptz not null default now(),
  constraint "ShaftDB_year_order" check ("YearEnd" is null or "YearStart" is null or "YearEnd" >= "YearStart")
);

create index if not exists "ShaftDB_oem_series_model_idx" on public."ShaftDB" ("OEM","Series","Model");
create index if not exists "ShaftDB_family_idx" on public."ShaftDB" ("FamilyID");
create index if not exists "ShaftDB_clubtype_idx" on public."ShaftDB" ("ClubType");
create index if not exists "ShaftDB_current_idx" on public."ShaftDB" ("CurrentFlag");

drop trigger if exists "ShaftDB_set_updated_at" on public."ShaftDB";
create trigger "ShaftDB_set_updated_at"
before update on public."ShaftDB"
for each row execute function public.fis_set_updated_at();

-- Extend the shared immutable-ID trigger safely to ShaftDB.
create or replace function public.fis_prevent_id_change()
returns trigger
language plpgsql
as $$
begin
  if tg_table_name = 'HeadDB' then
    if (to_jsonb(new) ->> 'HeadID') is distinct from (to_jsonb(old) ->> 'HeadID') then
      raise exception 'HeadID is immutable. Create a new record and deactivate/delete the erroneous old one.';
    end if;
  elsif tg_table_name = 'ClubSpecsDB' then
    if (to_jsonb(new) ->> 'SpecID') is distinct from (to_jsonb(old) ->> 'SpecID') then
      raise exception 'SpecID is immutable. Create a new record and deactivate the old logical record.';
    end if;
  elsif tg_table_name = 'ShaftDB' then
    if (to_jsonb(new) ->> 'ShaftID') is distinct from (to_jsonb(old) ->> 'ShaftID') then
      raise exception 'ShaftID is immutable. Create a new record and deactivate the old one.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists "ShaftDB_immutable_id" on public."ShaftDB";
create trigger "ShaftDB_immutable_id"
before update on public."ShaftDB"
for each row execute function public.fis_prevent_id_change();

alter table public."ShaftDB" enable row level security;
revoke all on table public."ShaftDB" from anon, authenticated;
grant select, insert, update, delete on table public."ShaftDB" to authenticated;

drop policy if exists "FIS authenticated ShaftDB admin" on public."ShaftDB";
create policy "FIS authenticated ShaftDB admin"
on public."ShaftDB" for all to authenticated
using ((select auth.uid()) is not null)
with check ((select auth.uid()) is not null);
