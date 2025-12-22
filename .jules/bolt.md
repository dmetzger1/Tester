## 2024-12-22 - [Reflow Reduction in Result Rendering]
**Learning:** Vanilla JS applications often suffer from N+1 reflow issues when updating lists item-by-item in a loop.
**Action:** Always check for loops that append to the DOM. Replace them with `DocumentFragment` to batch updates into a single reflow. This was applied to the golf hole results display, reducing 18 appends to 1.
