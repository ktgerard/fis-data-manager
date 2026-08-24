# FIS Data Manager — Phase 2C v0.1

This is a separate administration PWA for the Fitting Intelligence System. It does **not** modify or replace the production CRG, SRT, OEM Shaft Reference, Adapter Reference, or Specifications PWAs.

## Included in v0.1

- PostgreSQL/Supabase schema for exact FIS `HeadDB` and `ClubSpecsDB` fields
- Foreign-key relationship from ClubSpecsDB to HeadDB
- Immutable `HeadID` / `SpecID` protection
- Authenticated-only CRUD through Supabase Row Level Security
- Head search/filter and add/edit/deactivate
- ClubSpecs search/filter and add/edit
- CSV import with schema + relationship validation and preview before commit
- Insert-only or upsert import modes
- HeadDB and ClubSpecsDB CSV export
- Combined JSON database backup
- PWA shell/service worker
- Seed CSV exports generated from the supplied CRG workbook

## First run

1. Create a Supabase project.
2. In Supabase SQL Editor, run `sql/001_phase2c_schema.sql`.
3. In Supabase Auth settings, disable public self-signup for this first admin-only implementation.
4. Create the administrator user in Supabase Auth.
5. In the project Connect/API panel, copy the **Project URL** and **Publishable Key**. Do not use the service-role key in this browser app.
6. Edit `config.js` with those two values.
7. Host this folder with GitHub Pages or any static web server. For local testing, use a local web server rather than opening `file://` directly.
8. Sign in.
9. Import `seed/HeadDB_migration_ready.csv`, validate/preview, then commit. It contains all 2,738 heads; nine source rows had the invalid value `Y` in numeric `DataCompletenessScore`, so that field alone is blanked and logged in `HeadDB_migration_anomalies.csv`.
10. Import `seed/ClubSpecsDB_valid_parents.csv` (5,751 rows). The 32 remaining spec rows are preserved in `ClubSpecsDB_orphans_review.csv` because their four Bridgestone parent HeadIDs are absent from HeadDB. Add/correct those parent heads before importing the orphan review rows.

## Recommended initial migration sequence

Use the `*_migration_ready` / `*_valid_parents` seed files with **Insert new records only** for the first import. The untouched `HeadDB.csv` and `ClubSpecsDB.csv` are also included as source-preservation exports. Once the database is established, use **Upsert by ID** for reviewed maintenance batches. The app never regenerates HeadID or SpecID during import.

## Production PWA boundary

The technician PWAs remain independent and continue consuming their existing optimized JSON files. Phase 2C does not point them at Supabase. A later publishing step can generate versioned JSON snapshots from this database and deploy those snapshots separately.

## Backup note

The in-app full backup is a portable JSON backup of the Phase 2C application tables. Supabase/PostgreSQL project-level backups or `pg_dump` remain the stronger disaster-recovery mechanism once this becomes the source of truth.
