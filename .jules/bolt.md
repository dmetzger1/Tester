## 2024-01-22 - [Reflow Reduction with DocumentFragment]
**Learning:** Even if `appendChild` is fast in V8, using `DocumentFragment` is critical for architectural cleanliness and avoiding potential layout thrashing when elements are inserted into a visible container.
**Action:** When refactoring loop-based DOM insertions, always extract the element creation into a helper and use a fragment for the final append.
