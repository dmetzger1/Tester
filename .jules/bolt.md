## 2025-02-21 - N+1 DOM Layout Thrashing
**Learning:** The application was updating the DOM in a loop (18 times) during load and import, causing layout thrashing.
**Action:** Always batch bulk DOM updates using `DocumentFragment` to trigger only a single reflow.
