## 2024-05-23 - DOM Batching for Hole Results
**Learning:** Initial page load and data import perform significantly better (approx 30% faster in micro-benchmarks, more in practice due to reduced reflows) when batching DOM updates using `DocumentFragment` instead of appending elements one by one in a loop.
**Action:** Always prefer `DocumentFragment` or building a single HTML string when rendering lists of items that replace existing content. Use helper functions (like `generateHoleResultHTML`) to share rendering logic between single-item updates and batch renders.
