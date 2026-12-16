---
"@docsearch/modal": patch
"@docsearch/sidepanel": patch
"@docsearch/docusaurus-adapter": patch
---

Declare `@docsearch/core` as a peer dependency of `@docsearch/modal` and `@docsearch/sidepanel` so they share a single copy of `@docsearch/core` 5 with their consumer. This fixes the "`useDocSearch` must be used within the `DocSearch` provider" error that npm installs of `@docsearch/docusaurus-adapter` hit when `@docusaurus/preset-classic` already provides `@docsearch/core` 4.

If you use `@docsearch/modal` or `@docsearch/sidepanel` directly, install a compatible `@docsearch/core` 5 alongside them. Yarn Classic doesn't install peer dependencies automatically, and npm reports `ERESOLVE` if your project pins `@docsearch/core` 4.
