## 2024-05-23 - Initialization Blockers
**Learning:** Runtime errors in event listener registration (e.g., `ReferenceError` for missing handlers) in `DOMContentLoaded` can silently halt the entire initialization sequence, preventing subsequent dynamic UI generation.
**Action:** Always check the browser console or wrap initialization logic in try-catch blocks, and verify that all referenced functions exist before attempting optimization.

## 2024-05-23 - Batch DOM Insertions
**Learning:** The application was using a loop to append 18 individual elements to a container, causing 18 separate reflows on page load.
**Action:** Replaced with `DocumentFragment` to batch these into a single reflow. This is a standard pattern but critical here as it affects the initial render of the setup screen.
