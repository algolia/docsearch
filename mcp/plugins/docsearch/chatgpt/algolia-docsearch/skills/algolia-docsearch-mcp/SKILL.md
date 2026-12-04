---
name: algolia-docsearch-mcp
description: Use when the user asks about public developer documentation for a library, framework, SDK, API, CLI tool, or cloud service. Fetch current docs from Algolia DocSearch MCP and cite source URLs.
---

Use Algolia DocSearch MCP when the answer depends on current public developer documentation.

## Scope

Use this skill for:

- Setup and configuration questions about public libraries, frameworks, SDKs, APIs, CLI tools, and cloud services.
- API reference details, migrations, and code examples that should match current documentation.
- Questions that ask for documentation sources or citations.

Do not use this skill for:

- Private or internal documentation.
- Local code review or business logic.
- General programming concepts that do not require external documentation.
- Questions already answered by documentation the user supplied.
- DocSearch crawler operations, administration, or private Algolia indices.

## Default flow

For a normal question about one clearly named product, start with `algolia_docsearch_search_docs`. Treat it as the fast path, not the final fallback.

1. Set `library` to the official product, library, SDK, or platform name.
2. Set `query` to the actual documentation question in natural language.
3. Check that the selected documentation set belongs to the expected product and vendor.
4. Check that at least one returned chunk directly addresses the question.
5. If both checks pass, answer only from the returned documentation chunks and include their source URLs.

If either check fails, do not answer from weak or unrelated chunks. Continue with the recovery flow.

## Recovery and multi-docset flow

Use `algolia_docsearch_resolve_docset` followed by `algolia_docsearch_query_docs` when:

- `algolia_docsearch_search_docs` returns no documentation content.
- The selected documentation set is incorrect or uncertain.
- The returned chunks do not directly address the question.
- A runner-up documentation set appears more relevant than the selected one.
- The query may use different terminology from the documentation.
- The question needs broader coverage than the one-shot result provides.
- The question spans multiple products.
- The user asks to compare guidance across products.

For multi-product or comparison questions, use this flow immediately instead of starting with the one-shot tool.

1. Resolve the exact official vendor and product name, requesting 3 to 5 candidates. Resolve each product separately when the question spans products.
2. Inspect the candidates and select the official vendor's best match. Do not automatically query every candidate.
3. Query the best selected `docset_id`. Query up to 3 deliberately selected IDs together only when they are credible matches or the question genuinely spans documentation sets.
4. If the result is still weak, reformulate the documentation query once and query the selected IDs again.

If the user supplies a valid `docset_id`, call `algolia_docsearch_query_docs` directly. Do not resolve the same product repeatedly or keep widening the candidate set without evidence that the additional documentation sets are relevant.

## Answering

- Ground the answer only in returned documentation content.
- Prefer official vendor documentation sets over third-party mentions.
- Include source links next to the claims they support.
- Ask for a more specific product name or documentation source only after the recovery flow cannot identify or retrieve relevant official documentation.
- If recovery still returns no relevant documentation, say which product or documentation set was searched and state that no supported answer was found.
- Never invent citations, credentials, private data, or unsupported capabilities.
