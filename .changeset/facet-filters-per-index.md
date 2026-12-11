---
"@docsearch/modal": patch
"@docsearch/react": patch
"@docsearch/js": patch
---

Keep the `facetFilters` of an index on that index. DocSearch only preselects configured `facetFilters` for the facets listed in `facets`. Entries for other keys were applied to every index, and several entries for the same key, such as `version:-v3` and `version:-legacy`, were reduced to the last one.
