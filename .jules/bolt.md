## 2024-05-23 - Handle Missing Functions in Event Listeners
**Learning:** The codebase contains references to functions (e.g., `importRoundData`, `exportRoundToExcel`) that may be missing or removed. `addEventListener` calls with undefined listeners cause `ReferenceError` inside `DOMContentLoaded`, halting the entire initialization script.
**Action:** Always guard `addEventListener` calls with `typeof functionName !== 'undefined'` checks when working in this legacy codebase, especially for import/export functionality.

## 2024-05-23 - DOM Batching for Results
**Learning:** The `updateHoleByHoleResultsDisplay` function was causing layout thrashing by being called in a loop (18 times) during bulk data load (localStorage restore or file import).
**Action:** Implemented `renderAllHoleResults` using `DocumentFragment` to batch DOM insertions into a single reflow for bulk operations, while keeping single-hole updates specific.
