---
"@docsearch/react": patch
---

Fix importing `@docsearch/react` in Node.js and Vite SSR, where `@algolia/autocomplete-core` loads through its UMD `main` entry and has no named `createAutocomplete` export.
