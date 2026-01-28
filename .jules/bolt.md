## 2024-05-22 - Missing Functions & DOM Fragments
**Learning:** Legacy codebases may contain references to functions that do not exist (e.g., in event listeners), leading to latent crashes. Always verify existence before optimizing.
**Action:** Run a basic "health check" (e.g., node script parsing) to catch ReferenceErrors early.
**Learning:** Batching DOM updates with `DocumentFragment` significantly reduces reflows when rendering lists (like 18 holes), replacing O(n) reflows with O(1).
**Action:** Look for loops containing `appendChild` or `innerHTML` assignments and refactor to use Fragments.
