## 2024-05-22 - Missing Event Handlers Crash App
**Learning:** The codebase contained event listeners referencing undefined functions (`importRoundData`, `exportRoundToExcel`), which would cause `ReferenceError` inside `DOMContentLoaded`, halting execution and preventing any subsequent optimizations (like my DOM updates) from running.
**Action:** Always check for runtime errors that might block the "happy path" of optimization. Fixing existing bugs is sometimes a prerequisite for performance work.

## 2024-05-22 - DOM Reflows in Loops
**Learning:** Found a loop inserting 18 elements directly into the DOM. This causes 18 reflows.
**Action:** Used `DocumentFragment` to batch insertions into a single reflow. This is a standard pattern but critical for initialization performance.
