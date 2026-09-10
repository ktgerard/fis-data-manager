-- FIS Data Manager v0.4.1
-- Cleanup only the known/reviewed v0.4.0 audit items.
-- Run after taking a backup. Safe to re-run.

begin;

-- Remove the CRUD test head and any children it may have accumulated.
delete from public."OEM_Shaft_XRef" where "HeadID" = 'TM|2026|TEST|||IRON';
delete from public."ClubSpecsDB" where "HeadID" = 'TM|2026|TEST|||IRON';
delete from public."HeadDB" where "HeadID" = 'TM|2026|TEST|||IRON';

-- Four confirmed duplicate Mizuno / Dynamic Gold relationships.
-- Keep the richer/better consolidated source row in each pair:
-- MP-57 keep 01487; MP-60 keep 01497; MP-H4 keep 01559; MP-54 keep 01569.
delete from public."OEM_Shaft_XRef"
where "XRefID" in ('OEMX|01486','OEMX|01498','OEMX|01560','OEMX|01570');

commit;

-- Verification: both queries should return zero rows.
select "HeadID" from public."HeadDB" where "HeadID" = 'TM|2026|TEST|||IRON';
select "HeadID", "ShaftFamilyID", count(*) as duplicate_count,
       string_agg("XRefID", ', ' order by "XRefID") as xref_ids
from public."OEM_Shaft_XRef"
group by "HeadID", "ShaftFamilyID"
having count(*) > 1;
