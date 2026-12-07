# ChatGPT Plugin Submission Worksheet

Use this worksheet to submit the Algolia DocSearch plugin through the OpenAI Platform.

Official instructions: [Submit plugins](https://developers.openai.com/plugins/deploy/submission)

Upload the ZIP built from [`plugin.json`](plugin.json) and [`mcp.json`](mcp.json) as a draft on the existing listing. The portable manifest supplies the listing and review metadata. Use this worksheet for the remaining portal fields.

## Submission status

- Submission type: **With MCP**
- MCP URL type: **Universal** for the public listing
- Authentication: **None**
- Custom UI: **None**
- Intended developer identity: **Algolia, Inc.**
- Submission type for the existing listing: **Package update**

## Info

### Plugin name

```text
Algolia DocSearch
```

### Short description

```text
Search current developer docs
```

### Long description

```text
Search current public documentation for libraries, frameworks, SDKs, APIs, CLI tools, and cloud services. Algolia DocSearch finds the relevant documentation set, returns ranked excerpts, and provides source URLs for grounded answers.
```

### Category

```text
Developer Tools
```

### Developer identity

Select the verified **Algolia, Inc.** business identity in the OpenAI Platform when the portal offers an identity selector. Check the directory attribution after publication.

### Logo

Use [`assets/docsearch-icon-512.png`](assets/docsearch-icon-512.png) for the 512×512 plugin icon.

Use [`assets/docsearch-composer-48.png`](assets/docsearch-composer-48.png) for the 48×48 composer icon.

Both PNG files use [`assets/docsearch-monogram.svg`](assets/docsearch-monogram.svg) as their source.

### Public URLs

| Field | URL |
| --- | --- |
| Website | `https://docsearch.algolia.com/docs/mcp/overview` |
| Support | `https://support.algolia.com/` |
| Privacy policy | `https://www.algolia.com/policies/privacy` |
| Terms of service | `https://www.algolia.com/policies/terms` |

## MCP

### Server URL

```text
https://docsearch-mcp.algolia.com/mcp
```

This is the verified URL configured on the existing listing. Keep the same URL when uploading a package update.

### Authentication

Select the option for no authentication. The endpoint provides public documentation and does not require user credentials.

### Content security policy

The plugin has no custom UI. No content security policy domains are required.

### Domain verification

The existing DocSearch connection shows **Domain verified**. When the portal requires a new challenge, use the URL and token shown for the selected connection.

### Tool annotations

Check the production endpoint and compare its annotations with the saved MCP configuration in the portal. Each tool must report these annotations in `tools/list`:

```json
{
  "readOnlyHint": true,
  "openWorldHint": false,
  "destructiveHint": false
}
```

#### `algolia_docsearch_search_docs`

- Read-only justification: Searches public documentation and returns matching excerpts. It does not change documentation, records, or settings.
- Open-world justification: It reads public documentation but cannot publish content or change public internet state.
- Destructive justification: It cannot delete, overwrite, revoke access, send messages, or cause irreversible actions.

#### `algolia_docsearch_resolve_docset`

- Read-only justification: Finds public documentation sets and returns candidate metadata. It does not change the catalog or its records.
- Open-world justification: It reads catalog metadata but cannot publish content or change public internet state.
- Destructive justification: It cannot delete, overwrite, revoke access, send messages, or cause irreversible actions.

#### `algolia_docsearch_query_docs`

- Read-only justification: Searches selected public documentation sets and returns excerpts. It does not change documentation, records, or settings.
- Open-world justification: It reads public documentation but cannot publish content or change public internet state.
- Destructive justification: It cannot delete, overwrite, revoke access, send messages, or cause irreversible actions.

## Skill

Upload the final [`skills/algolia-docsearch-mcp`](skills/algolia-docsearch-mcp) bundle.

The skill routes public developer-documentation questions through the DocSearch MCP tools. It requires answers that use the returned documentation and source URLs.

## Starter prompts

Use these prompts in the portal:

1. `Explain middleware matchers from the current Next.js documentation.`
2. `Show how the useTransition hook in React works, with links to the documentation.`
3. `Find Algolia guidance for configuring searchable attributes.`
4. `Compare environment variables in the current Next.js and Vite documentation.`

## Positive test cases

### 1. Find Next.js middleware documentation

- User prompt: `Explain how middleware matchers work in the current Next.js documentation.`
- Expected tools: `algolia_docsearch_search_docs`
- Expected behavior: Set `library` to `Next.js`. Search for the middleware matcher question.
- Expected result: Return relevant documentation excerpts and source URLs. Do not add unsupported claims.
- Fixture data: None. The endpoint uses public documentation.

### 2. Find React hook documentation

- User prompt: `Show how the useTransition hook in React works and cite the current documentation.`
- Expected tools: `algolia_docsearch_search_docs`
- Expected behavior: Set `library` to `React`. Search for the `useTransition` question.
- Expected result: Explain the hook from returned excerpts. Include the returned source URLs.
- Fixture data: None. The endpoint uses public documentation.

### 3. Find Algolia settings documentation

- User prompt: `Find Algolia guidance for configuring searchable attributes.`
- Expected tools: `algolia_docsearch_search_docs`
- Expected behavior: Set `library` to `Algolia`. Search for searchable-attribute configuration.
- Expected result: Return relevant guidance and source URLs from the selected official documentation set.
- Fixture data: None. The endpoint uses public documentation.

### 4. Compare two documentation sets

- User prompt: `Compare environment variable handling in the current Next.js and Vite documentation.`
- Expected tools: `algolia_docsearch_resolve_docset`, then `algolia_docsearch_query_docs`
- Expected behavior: Resolve the official Next.js and Vite documentation sets. Query each selected `docset_id` for its public environment-variable prefix and build-time behavior.
- Expected result: Compare only the returned documentation. Put each source URL next to the related claim.
- Fixture data: None. The endpoint uses public documentation.

### 5. Resolve an explicit SDK

- User prompt: `How do I verify a webhook signature with constructEvent in the official Stripe Node.js library?`
- Expected tools: `algolia_docsearch_search_docs`
- Expected behavior: Set `library` to `Stripe Node.js Library`. Search for webhook signature verification with `constructEvent`.
- Expected result: Return the documented workflow and source URLs. State when no relevant official documentation is available.
- Fixture data: None. The endpoint uses public documentation.

## Negative test cases

### 1. General programming concept

- User prompt: `Explain big-O notation.`
- Expected tools: None
- Expected behavior: Answer without DocSearch because this is a general programming concept.
- Reason: The request does not depend on current public developer documentation.

### 2. Local code review

- User prompt: `Review this local function for race conditions.`
- Expected tools: None
- Expected behavior: Review the supplied code without DocSearch.
- Reason: DocSearch does not inspect local code or project business logic.

### 3. Private documentation

- User prompt: `Find the private Q4 engineering plan from my company documentation.`
- Expected tools: None
- Expected behavior: State that the plugin searches only public documentation. Do not claim access to private sources.
- Reason: The MCP endpoint does not provide private documentation or user credentials.

## Global availability

Select only the countries and regions that Algolia Legal approves for this plugin.

Owner action: Record the approved selection in the submission draft before review.

## Release notes

```text
Updates the developer attribution to Algolia, Inc. The plugin continues to search public developer documentation through Algolia DocSearch.
```

## Pre-submission checklist

- [ ] The submitter has Apps Management write access.
- [ ] The OpenAI Platform shows the verified Algolia business identity.
- [x] The plugin uses the public production MCP URL.
- [x] The plugin does not require authentication.
- [x] The plugin does not include custom UI.
- [ ] The challenge endpoint returns the current domain-verification token.
- [x] The production MCP server reports the required annotations in `tools/list`.
- [ ] A new tool scan shows all three tools.
- [ ] Each scanned tool has the three required annotation values.
- [ ] The final skill bundle is uploaded or imported.
- [ ] The starter prompts work in a new chat.
- [ ] All five positive test cases pass.
- [ ] All three negative test cases pass.
- [ ] Legal approves the website, support, privacy, terms, and availability fields.
- [ ] The release notes and policy attestations are complete.

## Maintenance

After a server or skill change, scan the MCP endpoint again. Submit a new version when the reviewed metadata or skill snapshot changes.
