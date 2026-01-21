## 2024-05-22 - DOM Batching for Lists
**Learning:** The application constructs UI lists (like stroke index inputs) using loops that append directly to the parent container, causing layout thrashing during initialization.
**Action:** Prefer `DocumentFragment` for any loop that appends multiple elements to the DOM to minimize reflows.
