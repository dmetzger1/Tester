# Bolt's Journal
## 2025-02-19 - ReferenceError Crashes
**Learning:** Pre-existing code might reference missing functions in event listeners (e.g., `importRoundData`), causing the entire script to crash during `DOMContentLoaded`. This blocks any performance testing or feature usage.
**Action:** Always check console logs for `ReferenceError` at startup. Guard event listener attachments with `typeof func === 'function'` or implement the missing stub.

## 2025-02-19 - DocumentFragment Batching
**Learning:** Replacing a loop of 18 `appendChild` calls with a single `DocumentFragment` update reduces reflows and makes the bulk render operation atomic.
**Action:** Identify N+1 DOM update loops and refactor them to use `DocumentFragment`.
