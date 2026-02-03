## 2024-05-22 - Batch DOM Updates for List Rendering
**Learning:** Legacy code often loops over data and appends elements one by one, causing N reflows. `DocumentFragment` is the standard vanilla JS solution to batch these into 1 reflow.
**Action:** Always check loops that manipulate the DOM. Replace with `DocumentFragment` or build a single HTML string if safe.
