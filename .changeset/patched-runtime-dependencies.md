---
"@docsearch/react": patch
"@docsearch/docusaurus-adapter": patch
"@docsearch/cli": patch
---

Require patched versions of dependencies with security advisories: `zod` 4.6.7 or later in `@docsearch/react`, `joi` 17.13.9 or later in `@docsearch/docusaurus-adapter`, and `@modelcontextprotocol/sdk` 1.32.2 or later in `@docsearch/cli`. The CLI no longer follows redirects to a different origin, so pass the final MCP server URL to `--endpoint`.
