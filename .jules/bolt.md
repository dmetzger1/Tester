## 2025-01-25 - Legacy Code Fragility
**Learning:** Legacy code often hides latent crashes (ReferenceError) that only surface when interacting with the page. A simple "health check" (verify console logs) is crucial before optimizing.
**Action:** Always capture console logs in verification scripts (`page.on('console', ...)`) to detect silent failures early.

## 2025-01-25 - DOM Batching
**Learning:** `DocumentFragment` is a robust pattern for vanilla JS loops that insert elements. It's not just for performance (reflows) but also makes the code structure clearer compared to condensed one-liners.
**Action:** Apply `DocumentFragment` pattern whenever finding loops that append to the DOM directly.
