# Bolt's Journal

## 2024-05-22 - Batching DOM Updates
**Learning:** The application initializes 18 stroke index inputs by appending them one by one to the DOM. This causes 18 separate reflows/repaints during page load.
**Action:** Use `DocumentFragment` to batch these insertions into a single DOM update. This is a standard pattern for minimizing layout thrashing.
