## 2024-05-23 - DOM Batching for Lists
**Learning:** Even in small vanilla JS apps, repeated DOM insertion in loops (O(N) reflows) is a common pattern that is easy to optimize.
**Action:** Always refactor loop-based DOM manipulation to use `DocumentFragment` for a single append operation.

## 2024-05-23 - Event Listener Safety
**Learning:** Referencing undefined functions in `addEventListener` throws errors that can halt script execution completely, breaking unrelated features.
**Action:** Guard optional event listeners with `typeof func === 'function'` checks, especially in projects without strict build steps/bundlers.
