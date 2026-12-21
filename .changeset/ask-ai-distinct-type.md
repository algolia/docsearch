---
"@docsearch/react": patch
"@docsearch/starlight-adapter": patch
---

Only accept a boolean or a number for `distinct` in the Ask AI `searchParameters`: Agent Studio rejects an attribute name such as `'url'` with an HTTP 422.
