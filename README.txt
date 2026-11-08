FIS Data Manager OEM Dropdown Update

Replace ONLY app.js in the Data Manager GitHub Pages repository.

Added OEM names and codes exactly matching the already-imported putter HeadDB:
Bettinardi BET
Evnroll EVN
L.A.B. Golf LAB
Odyssey ODY
Scotty Cameron SC
Toulon Golf TOU

IMPORTANT: Toulon Golf and Tour Edge share the TOU OEM code in the currently imported records. This update preserves the imported HeadIDs and existing Tour Edge code; it does not migrate identifiers. Potential same-year/model/type collisions require future review.

No other app.js logic was modified. No SQL or database changes. If the PWA still serves cached code after deployment, refresh or update its service worker cache version.
