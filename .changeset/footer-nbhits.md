---
"@docsearch/react": patch
---

Fix `state.context.nbHits` in `resultsFooterComponent`: it is now the total of the current query on every index, instead of growing with each keystroke and only adding the last index.
