# Bolt's Journal

## 2024-05-22 - Batch DOM Updates
**Learning:** The application renders hole results individually in a loop during data load, causing multiple reflows.
**Action:** Use `DocumentFragment` to batch these updates into a single DOM insertion for better performance on initial load and import.
