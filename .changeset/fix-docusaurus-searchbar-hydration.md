---
"@docsearch/docusaurus-adapter": patch
---

Use `useIsBrowser()` instead of `ExecutionEnvironment.canUseDOM` when rendering `SidepanelButton` and `DocSearchSidepanel` in `SearchBar` to avoid React hydration mismatch (#418) in production Docusaurus builds.
