## 2024-05-22 - [Reflow Reduction]
**Learning:** Optimizing a loop that appends to the DOM 18 times into a single `DocumentFragment` insertion is a textbook win for reducing reflows, but fixing runtime errors (like undefined references) is a prerequisite for any optimization to even run.
**Action:** Always verify the application runs without errors before attempting to profile or optimize. Fix the baseline first.
