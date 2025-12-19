## 2024-05-23 - DOM Batching for Lists
**Learning:** Even with small lists (18 items), repeated `appendChild` in a loop triggers multiple layout thrashing events.
**Action:** Always use `DocumentFragment` for list rendering. Refactor bulk-load logic to use a dedicated rendering function that utilizes fragments, while keeping single-item update logic separate but sharing the HTML generation code.
