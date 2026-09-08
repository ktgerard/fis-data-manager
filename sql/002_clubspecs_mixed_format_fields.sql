-- FIS Phase 2C v0.1.2
-- Preserve legitimate mixed-format ClubSpecs values.
-- Examples: GrindSort V/D/W/T, Lie 57-61, Length 45.75 / 44.75, Bounce 12/-8.

alter table public."ClubSpecsDB"
  alter column "GrindSort" type text using "GrindSort"::text,
  alter column "Lie" type text using "Lie"::text,
  alter column "Length" type text using "Length"::text,
  alter column "Bounce" type text using "Bounce"::text;
