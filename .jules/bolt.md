## 2024-05-23 - [Batch DOM Updates]
**Learning:** Repeatedly appending elements to the DOM in a loop (even with `insertBefore`) causes significant layout thrashing, especially when loading data (e.g., from LocalStorage or Excel import).
**Action:** Use `DocumentFragment` to build the entire subtree in memory and append it to the DOM in a single operation. This reduces reflows from N to 1.
