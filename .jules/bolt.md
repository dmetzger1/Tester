## 2024-05-23 - Runtime Errors Halting Initialization
**Learning:** Uncaught ReferenceErrors in event listeners inside 'DOMContentLoaded' stop the entire initialization sequence, leaving the UI in a broken/hidden state.
**Action:** Always check console for errors when the UI fails to render. Ensure all referenced functions are defined before attaching listeners.
