## 2024-05-23 - Performance Optimization of DOM Updates
**Learning:** Batching DOM updates with `DocumentFragment` is a critical optimization when rendering lists.
**Action:** When rendering lists of items (like hole results), use a `DocumentFragment` to build the entire list in memory and append it to the DOM once, reducing reflows/repaints from N to 1.
