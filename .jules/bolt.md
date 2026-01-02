## 2024-05-23 - DOM Batching for Lists
**Learning:** In Vanilla JS apps without a virtual DOM, looping to `innerHTML` or `appendChild` triggers layout thrashing.
**Action:** Always use `DocumentFragment` for list rendering. Extract HTML generation into a pure function to support both single-item updates and batch rendering.
