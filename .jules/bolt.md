## 2024-05-23 - DOM Batching for Lists
**Learning:** Inserting elements into the DOM one-by-one inside a loop causes multiple reflows and layout thrashing, especially for list rendering.
**Action:** Use `DocumentFragment` to batch multiple DOM insertions into a single reflow event. Extract HTML generation logic into a helper function to support both single-item updates and batch rendering.
