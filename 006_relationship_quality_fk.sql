-- FIS Phase 2C patch 006
-- Data Manager v0.4.0: complete the ShaftDB -> ShaftFamilyDB integrity chain.
-- Safe to run after ShaftFamilyDB and OEM_Shaft_XRef have been imported.
-- The FK is added only when every populated ShaftDB.FamilyID has a parent.

DO $$
DECLARE orphan_count bigint;
BEGIN
  SELECT count(*) INTO orphan_count
  FROM public."ShaftDB" s
  LEFT JOIN public."ShaftFamilyDB" f ON f."ShaftFamilyID" = s."FamilyID"
  WHERE nullif(btrim(s."FamilyID"),'') IS NOT NULL
    AND f."ShaftFamilyID" IS NULL;

  IF orphan_count = 0 THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint
      WHERE conname = 'ShaftDB_FamilyID_fkey'
        AND conrelid = 'public."ShaftDB"'::regclass
    ) THEN
      ALTER TABLE public."ShaftDB"
        ADD CONSTRAINT "ShaftDB_FamilyID_fkey"
        FOREIGN KEY ("FamilyID") REFERENCES public."ShaftFamilyDB"("ShaftFamilyID")
        ON UPDATE RESTRICT ON DELETE RESTRICT;
    END IF;
    RAISE NOTICE 'ShaftDB FamilyID foreign key is active; 0 orphaned populated FamilyIDs.';
  ELSE
    RAISE NOTICE 'Foreign key NOT added: % ShaftDB rows have FamilyIDs missing from ShaftFamilyDB. Run the v0.4.0 Data Quality audit.', orphan_count;
  END IF;
END $$;

create index if not exists "ShaftDB_family_idx" on public."ShaftDB" ("FamilyID");
