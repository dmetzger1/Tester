## 2026-02-06 - [Fragile Event Listeners]
**Learning:** Attaching event listeners to undefined functions (e.g., missing imports or dead code) throws `ReferenceError` inside `DOMContentLoaded`, halting the entire initialization script. This silent failure prevents other critical UI elements (like Stroke Index inputs) from rendering.
**Action:** Always guard event listener attachments with `typeof check !== 'undefined'` in legacy/vanilla JS projects where function existence isn't guaranteed by a bundler.
