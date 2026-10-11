# FIS Data Manager Phase 2C v0.5.0

## v0.5.1 — Cut Room usability

- Corrected automatic next-ID generation for `SUP-####` and `VIT-####`. Retired gaps are not reused; the next ID is highest existing numeric suffix + 1.
- Supply Item `category` is now a controlled dropdown populated from categories already present in the live Cut Room master data.
- After saving a new Supply Item, Data Manager offers to create its Vendor Item immediately and carries the new Supply Item ID forward.
- Fixed the Price History read-only table renderer.
- Improved Cut Room table display labels for related vendor, supply-item, and presentation-group values.

No database migration is required for v0.5.1.

## v0.5.0 — Cut Room Supplies

Adds authenticated maintenance for the existing Cut Room Supabase tables:

- Supply Items — add/edit/deactivate; Min/Max; monthly-count flag; presentation group/order.
- Vendor Items — add/edit/deactivate; supplier, SKU, vendor part number, price, preferred flag.
- Vendors — add/edit/deactivate.
- Presentation Groups — add/edit and reorder.
- Price History — read-only view (latest 500 rows).

Inventory sessions/counts and order/order-line history remain transactional and are intentionally not editable here.

No database migration is required for v0.5.0 if the Cut Room schema and presentation-group additions are already installed.

# FIS Data Manager Phase 2C — v0.4.6

## SRT publisher

Adds **Publish SRT Snapshot ZIP**.

The current SRT does not fetch `shaft_data.json` at runtime. `index.html` loads `data.js`, which embeds both the shaft and head arrays. Therefore this publisher creates a synchronized deployment package containing:

- `data.js` — deploy to the SRT repository root; this is the runtime data source
- `data/shaft_data.json`
- `data/head_data.json`
- `data/data_version.json`
- `README_PUBLISH_SRT.txt`

### Source rules
- Shaft data comes directly from live `ShaftDB`.
- Head data uses the same operational-head rule as the CRG publisher: HeadDB records represented by at least one ClubSpecsDB row.
- The publisher validates ShaftDB → ShaftFamilyDB and ClubSpecsDB → HeadDB relationships before generating files.
- The 90-field shaft and 40-field head contracts match the uploaded SRT baseline.
- No scoring/matching logic is changed.
- No Supabase schema change.
- `config.js` remains excluded.

### Repository cleanup note
The old SRT repository contains duplicate root-level `shaft_data.json`, `head_data.json`, and `data_version.json`. The current `index.html` does not load those files. They can be deleted after the new snapshot is deployed to reduce ambiguity.

---

# FIS Data Manager Phase 2C — v0.4.5

## Shaft PWA publisher

Adds **Publish Shaft Data ZIP** beside the CRG Snapshot publisher.

The publisher reads the live Supabase `ShaftDB`, `ShaftFamilyDB`, `OEM_Shaft_XRef`, and `HeadDB` tables and produces the three existing OEM Shaft Reference PWA data contracts:

- `shaft_families.json`
- `shaft_family_details.json`
- `oem_shaft_xref.json`

The ZIP is ready to unpack into `pwa-crg/data/`.

### Validation and compatibility
- `shaft_families.json` remains an object keyed by `ShaftFamilyID`.
- `shaft_family_details.json` remains an object keyed by `FamilyID`, summarizing weights, weight classes, flexes, torque range, launch, spin, tip sizes, availability, and record counts from live ShaftDB.
- `oem_shaft_xref.json` remains an array using the established 13-field XRef contract.
- Publish stops if ShaftDB contains a missing family, or XRef contains a missing HeadDB/ShaftFamilyDB parent.
- No Supabase schema change.
- `config.js` remains excluded.

---

# FIS Data Manager Phase 2C — v0.4.4

## Controlled batch application of reviewed matrix flags

This release adds **Apply all reviewed matrix flags** to the Data Quality tab.

### Safeguards
- Shows the number of HeadDB records and total related ClubSpecs rows before confirmation.
- Updates only `SpecMatrixCompleteFlag`.
- Keeps HeadDB and existing ClubSpecs rows synchronized for each HeadID.
- Processes one reviewed head at a time.
- Stops on the first error, reports how many succeeded, and reruns the audit.
- Successful completion reruns the audit immediately.
- Individual matrix repair buttons remain available.
- Completeness scoring/application logic is unchanged from v0.4.3.
- No Supabase schema change is required.
- `config.js` remains excluded.

---

# FIS Data Manager Phase 2C — v0.4.3

## Controlled application of reviewed completeness scores

This release keeps the v0.4.2 scoring rules unchanged and enables writing the reviewed results to `HeadDB.DataCompletenessScore`.

### Safeguards
- Individual **Apply** action remains available per head.
- **Apply all reviewed scores** shows record count, score range, and current/historical counts before confirmation.
- Score application updates only `DataCompletenessScore`; it does not overwrite other HeadDB fields or any ClubSpecs data.
- Batch updates are intentionally keyed one record at a time. If any update fails, processing stops, reports how many succeeded, and reruns the audit so the remaining queue is visible.
- A successful batch immediately reruns the Data Quality audit.
- SpecMatrixCompleteFlag recommendations remain a separate, individually approved repair path.
- No Supabase schema change is required.
- `config.js` remains excluded from the deployment package.

---

# FIS Data Manager Phase 2C — v0.4.2

## Data-quality rule refinement

v0.4.2 is deliberately conservative. It does not bulk-repair data and it disables writing suggested DataCompletenessScore values while the scoring model is being validated.

### Changes
- Completeness scoring is now **applicability-aware** and normalized only across applicable fields.
- `AdapterFamily` is scored only when the head already has an adapter value or `HoselType` indicates an adjustable / adapter-based hosel. Conventional bonded irons and wedges are not penalized.
- Bend guidance is scored only for irons and wedges.
- `Notes` is optional and no longer affects completeness.
- `SpecMatrixCompleteFlag` is treated as derived maintenance metadata and no longer affects the completeness score.
- ClubSpecs coverage uses repair-oriented applicable fields: Loft, Lie, Length, SwingWeight, HoselSize, plus Bounce for wedges.
- A new **SpecMatrixCompleteFlag recommendations** queue finds blank HeadDB flags where every applicable field on every existing ClubSpecs row is populated.
- Matrix recommendations are conservative: they validate the rows currently stored; they do **not** claim that every possible OEM club/loft row has been captured.
- Each matrix repair requires individual approval. Approved repairs set `SpecMatrixCompleteFlag = Y` on HeadDB and the existing ClubSpecs rows for that HeadID.
- Completeness score writing is intentionally disabled in v0.4.2; provisional scores remain visible for rule validation.

### Suggested validation cases
Start with `TM|2025|P790|||IRON`, then inspect at least one wedge, driver, fairway and hybrid before approving scores as authoritative.

### Deployment
No Supabase schema change is required. Overlay the web files on the existing Data Manager deployment. `config.js` is intentionally excluded from this package.

---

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


## v0.1.5 Head entry guardrails
- New HeadID is generated from OEMCode | ReleaseYear | normalized Model | normalized Variant | blank reserved segment | upper-case ClubType.
- Standard/STD variant is omitted from the ID segment.
- OEM is selected from the current FIS canonical list and OEMCode is generated automatically.
- Controlled HeadDB fields use validated selects where the FIS domain is defined.
- Duplicate HeadID is checked before insert. Existing HeadID remains immutable.


## v0.1.5 CRUD refinement
- Add Spec pre-populates HeadID from the current spec filter, the most recently used/saved head, or the most recently updated HeadDB record.
- New SpecID is read-only and generated as `HeadID|Club` as soon as Club is entered.
- Saving/editing a head remembers that HeadID for the next spec entry.
- No database schema change is required.


## v0.1.6 — CRG Snapshot Publisher

Backup / Export now includes **Publish CRG Snapshot ZIP**. The publisher reads the live HeadDB and ClubSpecsDB tables and creates the four CRG runtime files in their existing formats: `heads.json`, `club_specs.json`, `head_reference.json`, and `data_version.json`. `heads.json` contains heads with at least one ClubSpecsDB row; `head_reference.json` contains every HeadDB row in compact reference form. Replace the four files in `pwa-crg/data/` and redeploy the CRG.


## v0.3.0 — Guarded Head delete + ShaftDB CRUD

- HeadDB rows now have a guarded **Delete** action for true errors/duplicates/test records.
- Delete is refused while any ClubSpecsDB rows reference the head; the database foreign key remains the final safety net.
- ShaftDB is added as the third Data Manager table using the existing 90-column FIS schema.
- ShaftDB supports search/filter, add/edit/deactivate, CSV validation/import, CSV export, and inclusion in the full JSON backup.
- Existing ShaftID values are immutable after creation.
- Run `sql/004_add_shaftdb.sql` in Supabase before deploying this version.
- CRG Snapshot publishing remains HeadDB + ClubSpecsDB only; ShaftDB does not change the CRG runtime contract.


## v0.3.0 migration order
1. Run `sql/005_add_shaftfamily_xref.sql` in Supabase SQL Editor.
2. In Data Manager CSV Import, import `seed/ShaftFamilyDB_migration_ready.csv` first (Insert).
3. Import `seed/OEM_Shaft_XRef_migration_ready.csv` second (Insert).
4. Verify Shaft Families shows 2,630 rows and OEM Shaft XRef shows 3,460 rows.
5. Export a full FIS JSON backup.

The family seed was reconciled against the current 2,882-row ShaftDB: detailed-record counts were refreshed and three current ShaftDB FamilyIDs missing from the Aug. 21 family file were added. Existing reference families were retained for XRef integrity.

## v0.4.0 — Relationship Data Quality + Navigation

- Adds a Data Quality tab that audits the full `HeadDB → OEM_Shaft_XRef → ShaftFamilyDB → ShaftDB` chain without changing data.
- Flags orphaned XRef parents, orphaned ShaftDB families, stored-vs-live family count mismatches, duplicate HeadID + ShaftFamilyID relationships, and heads missing `DataCompletenessScore`.
- Adds relationship navigation buttons among Heads, OEM XRefs, Shaft Families, and detailed Shafts.
- Adds `sql/006_relationship_quality_fk.sql`, which adds the deferred `ShaftDB.FamilyID → ShaftFamilyDB.ShaftFamilyID` foreign key only if the live data has zero orphaned populated FamilyIDs.
- `config.js` is intentionally excluded from this release ZIP. Keep the configured file already deployed in GitHub; `config.example.js` remains as the template.

### Upgrade from v0.3.0
1. Back up/export the live database.
2. Run `sql/006_relationship_quality_fk.sql` in Supabase SQL Editor.
3. Upload the v0.4.0 web files to the Data Manager repo **without replacing your existing `config.js`**. This ZIP does not contain `config.js`.
4. Sign in and run **Data Quality → Run relationship audit**.
5. Review flagged rows before making any cleanup changes.

## v0.4.1 — Completeness Work Queue + Reviewed Cleanup

- Adds a deterministic, review-only `DataCompletenessScore` calculator to Data Quality.
- Scores are based on 100 available points across identity/lifecycle (25), repair-critical head data (25), live ClubSpecs coverage (35), and reference/identification metadata (15).
- The work queue shows the suggested score, live spec-row count, and the exact fields/coverage costing points.
- Current heads are prioritized first, then lowest suggested score; no value is written until **Apply** is clicked for that individual head.
- Adds `sql/007_cleanup_known_quality_items.sql` to remove the approved `TM|2026|TEST|||IRON` test head (and any children) plus the four reviewed duplicate Mizuno/Dynamic Gold XRef rows.
- The retained duplicate-pair rows are `OEMX|01487`, `OEMX|01497`, `OEMX|01559`, and `OEMX|01569` because they preserve the richer or equivalent preferred source metadata.
- `config.js` remains excluded from the release package.

### Upgrade from v0.4.0
1. Export a full backup.
2. Run `sql/007_cleanup_known_quality_items.sql` in Supabase SQL Editor.
3. Upload the v0.4.1 web files over the existing Data Manager repo; keep your existing `config.js`.
4. Run **Data Quality → Run data quality audit**. The relational review count should be zero.
5. Review suggested head completeness scores and apply them individually as appropriate. The calculator never bulk-writes scores.


## v0.4.1a hotfix
Fixed Full FIS JSON Backup callback argument handling. No schema or data changes.
