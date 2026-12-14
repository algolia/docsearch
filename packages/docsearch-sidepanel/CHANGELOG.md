# @docsearch/sidepanel

## 5.3.0

### Patch Changes

- Updated dependencies [a30d0d2]
- Updated dependencies [80ccaf5]
- Updated dependencies [04762b7]
- Updated dependencies [13ceca2]
- Updated dependencies [0fb6de8]
- Updated dependencies [b96d566]
- Updated dependencies [4a984cc]
  - @docsearch/react@5.3.0
  - @docsearch/css@5.3.0
  - @docsearch/core@5.3.0

## 5.2.0

### Patch Changes

- 084a151: Publish license banners without the `UNRELEASED` marker. The release job now builds the packages itself, so the banner is set during the release build.
- Updated dependencies [854a42a]
- Updated dependencies [084a151]
- Updated dependencies [b81d381]
- Updated dependencies [b339636]
- Updated dependencies [4cf99d5]
- Updated dependencies [854f9d3]
  - @docsearch/react@5.2.0
  - @docsearch/core@5.2.0
  - @docsearch/css@5.2.0

## 5.1.2

### Patch Changes

- Updated dependencies [e98f0f7]
- Updated dependencies [12ab5da]
- Updated dependencies [439328e]
  - @docsearch/react@5.1.2
  - @docsearch/css@5.1.2
  - @docsearch/core@5.1.2

## 5.1.1

### Patch Changes

- ff16bf6: Add `@docsearch/react/sidepanelButton` and `@docsearch/react/sidepanelPanel` entry points so consumers can statically import the Sidepanel trigger while dynamically importing the panel (and its Ask AI/Markdown dependencies) only when needed. `@docsearch/sidepanel` now uses these split entries internally.
- 1775a18: Fix a crash on Safari 14 when importing DocSearch bundles. Marked's lookbehind feature detection was being incorrectly optimized away by the build tool, causing it to always pick a regex pattern that Safari 14 can't parse. Upgraded tsdown/rolldown to pick up the upstream fix, and removed an unrelated lookbehind from the Ask AI link extractor for the same reason.
- Updated dependencies [ff16bf6]
- Updated dependencies [1775a18]
- Updated dependencies [0e5bde9]
  - @docsearch/react@5.1.1
  - @docsearch/core@5.1.1
  - @docsearch/css@5.1.1

## 5.1.0

### Patch Changes

- Updated dependencies [977cf17]
- Updated dependencies [3914a42]
  - @docsearch/react@5.1.0
  - @docsearch/css@5.1.0
  - @docsearch/core@5.1.0

## 5.0.5

### Patch Changes

- @docsearch/css@5.0.5
- @docsearch/core@5.0.5
- @docsearch/react@5.0.5

## 5.0.4

### Patch Changes

- Updated dependencies [f29b541]
  - @docsearch/react@5.0.4
  - @docsearch/css@5.0.4
  - @docsearch/core@5.0.4

## 5.0.3

### Patch Changes

- Updated dependencies [537afaa]
  - @docsearch/react@5.0.3
  - @docsearch/css@5.0.3
  - @docsearch/core@5.0.3

## 5.0.2

### Patch Changes

- Updated dependencies [1508196]
- Updated dependencies [59c575f]
  - @docsearch/react@5.0.2
  - @docsearch/css@5.0.2
  - @docsearch/core@5.0.2

## 5.0.1

### Patch Changes

- Updated dependencies [4ac53c4]
  - @docsearch/react@5.0.1
  - @docsearch/css@5.0.1
  - @docsearch/core@5.0.1

## 5.0.0

### Major Changes

- ecd905d: # DocSearch v5-beta

  DocSearch v5 is a major release that introduces AI-powered answers via Agent
  Studio, a refreshed search UI, and a modernized package architecture.

  ## Ask AI & Agent Studio

  - Agent Studio integration with core tools and dynamic tool calls
  - Conversation memory support
  - Compatibility with the Algolia MCP search tool, with aggregated MCP search
    tool calls
  - Dynamic index selection for Agent Studio
  - Feedback integration, including feedback notes and tags
  - Prompt suggestions in keyword search and follow-up prompt suggestions
  - Ask AI modal split into its own component and Ask AI transport layer removed

  ## Search UI

  - Refreshed v5 UI with improved dark theme, sources panel, and accessibility
  - Faceted search with filter chips
  - Hit breadcrumbs and result badges

  ## Packaging & architecture

  - New `@docsearch/cli` package for MCP setup and search
  - MCP plugin support
  - Split JS bundles for search-only usage and JS-based hybrid mode
  - Migrated the build system to tsdown
  - Migrated CSS building to LightningCSS

  ## Breaking changes

  - Ask AI related props are now nested under a single root `askai` option
  - The Ask AI transport layer has been removed

### Patch Changes

- ecd905d: feat(v5): UI and DX updates

  - Rename the Ask AI assistantId option to agentId (adapter theme.SearchModal.askAi.assistantId → agentId)
  - appId and apiKey moved up into @docsearch/core, so they're configured once and shared
  - Removed the indexName prop from the Sidepanel
  - Facet defaults can now be read from the index searchParameters
  - Restored nested grouping of search results

- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
  - @docsearch/react@5.0.0
  - @docsearch/css@5.0.0
  - @docsearch/core@5.0.0

## 5.0.0-beta.4

### Patch Changes

- Updated dependencies [ee9fddb]
  - @docsearch/css@5.0.0-beta.4
  - @docsearch/react@5.0.0-beta.4
  - @docsearch/core@5.0.0-beta.4

## 5.0.0-beta.3

### Patch Changes

- Updated dependencies [3f74c33]
- Updated dependencies [b33a7f7]
- Updated dependencies [fe4d0c2]
- Updated dependencies [4e44b55]
- Updated dependencies [9a1b3e4]
- Updated dependencies [b28bc84]
  - @docsearch/core@5.0.0-beta.3
  - @docsearch/react@5.0.0-beta.3
  - @docsearch/css@5.0.0-beta.3

## 5.0.0-beta.2

### Patch Changes

- 4f6b5b1: feat(v5): UI and DX updates

  - Rename the Ask AI assistantId option to agentId (adapter theme.SearchModal.askAi.assistantId → agentId)
  - appId and apiKey moved up into @docsearch/core, so they're configured once and shared
  - Removed the indexName prop from the Sidepanel
  - Facet defaults can now be read from the index searchParameters
  - Restored nested grouping of search results

- Updated dependencies [5eac1fd]
- Updated dependencies [4f6b5b1]
- Updated dependencies [9fe6738]
  - @docsearch/react@5.0.0-beta.2
  - @docsearch/css@5.0.0-beta.2
  - @docsearch/core@5.0.0-beta.2

## 5.0.0-beta.1

### Patch Changes

- Updated dependencies [f8e0678]
- Updated dependencies [09861c8]
  - @docsearch/react@5.0.0-beta.1
  - @docsearch/css@5.0.0-beta.1
  - @docsearch/core@5.0.0-beta.1

## 5.0.0-beta.0

### Major Changes

- a8ed1ea: # DocSearch v5-beta

  DocSearch v5 is a major release that introduces AI-powered answers via Agent
  Studio, a refreshed search UI, and a modernized package architecture.

  ## Ask AI & Agent Studio

  - Agent Studio integration with core tools and dynamic tool calls
  - Conversation memory support
  - Compatibility with the Algolia MCP search tool, with aggregated MCP search
    tool calls
  - Dynamic index selection for Agent Studio
  - Feedback integration, including feedback notes and tags
  - Prompt suggestions in keyword search and follow-up prompt suggestions
  - Ask AI modal split into its own component and Ask AI transport layer removed

  ## Search UI

  - Refreshed v5 UI with improved dark theme, sources panel, and accessibility
  - Faceted search with filter chips
  - Hit breadcrumbs and result badges

  ## Packaging & architecture

  - New `@docsearch/cli` package for MCP setup and search
  - MCP plugin support
  - Split JS bundles for search-only usage and JS-based hybrid mode
  - Migrated the build system to tsdown
  - Migrated CSS building to LightningCSS

  ## Breaking changes

  - Ask AI related props are now nested under a single root `askai` option
  - The Ask AI transport layer has been removed

### Patch Changes

- Updated dependencies [a8ed1ea]
  - @docsearch/core@5.0.0-beta.0
  - @docsearch/css@5.0.0-beta.0
  - @docsearch/react@5.0.0-beta.0
