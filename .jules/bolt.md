## 2024-05-23 - DOM Batching for Lists
**Learning:** In vanilla JS apps without a framework's virtual DOM, repeated `appendChild` calls in a loop cause significant layout thrashing (reflows).
**Action:** Always batch DOM updates using `DocumentFragment` when rendering lists or tables. It reduces N reflows to 1.
