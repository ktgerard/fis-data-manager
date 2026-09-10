# Phase 2C implementation notes

## Why Supabase/PostgreSQL

It preserves a real relational model, gives FIS foreign keys and database constraints, supports authentication/RLS without putting a privileged key in the PWA, and leaves a clean path to future tables (`ShaftDB`, `ShaftFamilyDB`, `OEM_Shaft_XRef`, `HeadAliasDB`, `RepairNotesDB`). The current technician PWAs do not need to change.

## Deliberate v0.1 choices

- Exact FIS field names are retained in PostgreSQL to keep CSV round trips lossless and understandable.
- IDs are immutable after insert. A mistaken ID becomes a new record plus deactivation/correction of the old record; this prevents cascading breakage in PWA snapshots and cross-reference tables.
- Deletes are not exposed for heads. “Deactivate” is the normal lifecycle operation.
- Specs use FK `ON DELETE RESTRICT`, so a parent head cannot be removed while child specs exist.
- Import preview is client-side plus database-aware validation. Commit is batched. It is not yet a single server-side transaction across an entire CSV; that is a Phase 2C.1 hardening candidate using a PostgreSQL RPC/staging-table import.

## Source inspection findings

- Supplied CRG workbook: 2,738 unique HeadDB records, no duplicate HeadIDs.
- Supplied CRG workbook: 5,783 unique ClubSpecsDB records, no duplicate SpecIDs.
- 32 ClubSpecsDB rows reference 4 HeadIDs absent from HeadDB:
  - BSG|2022|TOUR B JGR 2022|||IRON
  - BSG|2022|TOUR B X 2022|||IRON
  - BSG|2024|TOUR B JGR 2024|||IRON
  - BSG|2024|TOUR B XF 2024|||IRON
- The deployed CRG `heads.json` in the supplied PWA package contains 916 records, confirming that the database migration source should be the fuller workbook HeadDB rather than the current optimized PWA head snapshot.

- 9 HeadDB rows have `DataCompletenessScore = Y` in the workbook. The migration-ready seed blanks only that invalid numeric field and logs all nine records for review; the untouched source export remains included.


## v0.1.2 — ClubSpecs mixed-format preservation

Corrected ClubSpecs schema/validation so GrindSort, Lie, Length, and Bounce preserve existing FIS mixed-format source values instead of being forced numeric. ClubSort, Loft, HoselSize, and DataCompletenessScore remain numeric. Existing HeadDB is unchanged.
