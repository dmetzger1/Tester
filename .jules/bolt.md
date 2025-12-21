## 2025-12-21 - Batch DOM Updates & DOM Structure Assumptions
**Learning:**
1.  **Batching Matters:** Repeatedly appending to the DOM in a loop (O(n)) triggers n reflows. Replacing this with `DocumentFragment` (1 reflow) is a crucial optimization for bulk updates like loading saved state or importing data.
2.  **DOM Structure Dependency:** The original sorting logic in `updateHoleByHoleResultsDisplay` failed because it incorrectly assumed the ID format. It tried to parse `split('-')[2]` on `holeResultDisplay-1`, which returns undefined. Always verify assumptions about string formats when parsing IDs for logic.
3.  **Broken Event Listeners:** ReferenceErrors in `DOMContentLoaded` (from undefined event handlers like `importRoundData`) can silently abort the entire initialization script, preventing critical UI elements (like dynamic inputs) from being generated. Debugging this requires checking console logs carefully for script execution halts.

**Action:**
-   Always prefer `DocumentFragment` for lists generated in loops.
-   When fixing performance, also verify correctness of the logic being optimized (like the broken sorting).
-   If initialization code fails silently, check for ReferenceErrors in event listener attachments early in the script.
