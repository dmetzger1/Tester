## 2026-01-09 - Batch DOM Updates
**Learning:** Initializing large lists (like 18 holes) one by one triggers multiple reflows.
**Action:** Use `DocumentFragment` and batch rendering logic (like `renderAllHoleResults`) to append elements in a single operation during bulk loads (import/init).
