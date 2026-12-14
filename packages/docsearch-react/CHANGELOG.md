# @docsearch/react

## 5.3.0

### Patch Changes

- a30d0d2: Render hit attributes without a snippet as text instead of HTML, so raw markup in indexed records or recent searches no longer runs. HTML entities now decode in a single pass, including numeric ones. Ask AI markdown escapes raw `<pre>` and `<script>` tags and always escapes code blocks.
- 80ccaf5: Keep the `facetFilters` of an index on that index. DocSearch only preselects configured `facetFilters` for the facets listed in `facets`. Entries for other keys were applied to every index, and several entries for the same key, such as `version:-v3` and `version:-legacy`, were reduced to the last one.
- 13ceca2: Keep focus in the search input when clicking the results scrollbar, a group title, or the modal footer, so the arrow keys keep navigating results.
- 0fb6de8: Use `currentColor` instead of a hardcoded stroke color on `NoResultsIcon` so it inherits `--docsearch-icon-color` and adapts to dark mode and custom themes.
- b96d566: Fix importing `@docsearch/react` in Node.js and Vite SSR, where `@algolia/autocomplete-core` loads through its UMD `main` entry and has no named `createAutocomplete` export.
- 4a984cc: Display Agent Studio guardrail fallback responses instead of interrupted assistant text in the modal and sidepanel.
- Updated dependencies [04762b7]
  - @docsearch/css@5.3.0
  - @docsearch/core@5.3.0

## 5.2.0

### Minor Changes

- 854a42a: ---

  ## "@docsearch/react": minor

  feat(react): add `mergeFacetFilters` helper, exported from `@docsearch/react/utils`

  Merges `facetFilters` the way faceted search does: values for the same facet across inputs are ORed, and different facets are ANDed. Negated values (`facet:-value`) are always ANDed.

### Patch Changes

- 084a151: Publish license banners without the `UNRELEASED` marker. The release job now builds the packages itself, so the banner is set during the release build.
- b81d381: Allow `facetFilters` types for Agent Studio `searchParameters`
- b339636: Skip the scrollbar width compensation when the page sets `scrollbar-gutter: stable`, so opening the modal no longer shifts the page.
- 4cf99d5: Update the Ask AI `apiKey`, `appId`, and `askAi` prop docs to say "agent" instead of "assistant" to match Agent Studio naming.
- Updated dependencies [084a151]
- Updated dependencies [854f9d3]
  - @docsearch/core@5.2.0
  - @docsearch/css@5.2.0

## 5.1.2

### Patch Changes

- e98f0f7: Fix the Control key hint's pressed feedback on Windows and Linux while preserving its width.
- 12ab5da: Ignore Enter while an IME composition is in progress, so confirming a Japanese, Chinese, or Korean conversion no longer selects a search result or sends an Ask AI prompt.
- 439328e: Fix Ask AI resending the conversation after server-executed tool calls (search, memory), which Agent Studio rejected with "Conversation must end with a user message or resolved tool results". Automatic sends now only happen after client-executed tools (`onToolCall`) complete.
  - @docsearch/css@5.1.2
  - @docsearch/core@5.1.2

## 5.1.1

### Patch Changes

- ff16bf6: Add `@docsearch/react/sidepanelButton` and `@docsearch/react/sidepanelPanel` entry points so consumers can statically import the Sidepanel trigger while dynamically importing the panel (and its Ask AI/Markdown dependencies) only when needed. `@docsearch/sidepanel` now uses these split entries internally.
- 1775a18: Fix a crash on Safari 14 when importing DocSearch bundles. Marked's lookbehind feature detection was being incorrectly optimized away by the build tool, causing it to always pick a regex pattern that Safari 14 can't parse. Upgraded tsdown/rolldown to pick up the upstream fix, and removed an unrelated lookbehind from the Ask AI link extractor for the same reason.
- 0e5bde9: Make closed Sidepanels inert so their content is excluded from keyboard navigation and the accessibility tree while preserving conversation state.
- Updated dependencies [1775a18]
  - @docsearch/core@5.1.1
  - @docsearch/css@5.1.1

## 5.1.0

### Minor Changes

- 977cf17: feat(facets): Support selecting multiple values per facet

  `FacetBar` now renders checkbox items instead of a radio group, so users can
  select more than one value per facet. Selected values for the same facet are
  combined into an Algolia `facetFilters` OR group; different facets are still
  combined with AND. Configured `facetFilters` OR groups that share a single
  facet key (for example `['lang:en', 'lang:fr']`) are now recognized as the
  default selection for that facet, in addition to single `key:value` entries.

- 3914a42: Upgrade `ai` to v6 and `@ai-sdk/react` to v3

### Patch Changes

- Updated dependencies [977cf17]
  - @docsearch/css@5.1.0
  - @docsearch/core@5.1.0

## 5.0.5

### Patch Changes

- @docsearch/css@5.0.5
- @docsearch/core@5.0.5

## 5.0.4

### Patch Changes

- f29b541: fix: Allow `DocSearchAI` to accept Ask AI-specific modal translations.
  - @docsearch/css@5.0.4
  - @docsearch/core@5.0.4

## 5.0.3

### Patch Changes

- 537afaa: fix(askai): Fixes `interceptAskAiEvent` not being called when selecting an Ask AI item with keyboard (`Enter`)
  - @docsearch/css@5.0.3
  - @docsearch/core@5.0.3

## 5.0.2

### Patch Changes

- 1508196: Fix Ask AI conversations breaking after stopping a stream mid-tool-call. Incomplete tool parts (`input-streaming`/`input-available`) are now pruned before resending, so the dangling `tool_use` no longer causes the provider to reject every subsequent question.
- 59c575f: fix(askai): preserve the conversation when opening Ask AI from the results row [#3010](https://github.com/algolia/docsearch/issues/3010)
  - @docsearch/css@5.0.2
  - @docsearch/core@5.0.2

## 5.0.1

### Patch Changes

- 4ac53c4: Fixes missing published export for keyword only `<DocSearch />` that was missed in [#2884](https://github.com/algolia/docsearch/pull/2884).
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

- ecd905d: feat(v5): General UI styling updates and fixes

  - New `--docsearch-font-family` variable, used by the search button, keyboard
    keys, modal, and sidepanel. It replaces the system font stacks that were
    duplicated across `sidepanel.css` and `button.css`, so overriding one
    variable now themes every DocSearch surface
  - The search input and modal heading are `1rem` at every breakpoint
    (previously `0.875rem` with a mobile-only override)
  - `.DocSearch-Title` uses `line-height: 1.5em` instead of `0.5em` and adds
    `overflow-wrap: anywhere`, so long titles wrap instead of overlapping (#2908)
  - Hit icon `svg` sizing moved into `.DocSearch-Hit-icon`. The
    `.DocSearch-Hit-icon--small` modifier is replaced by
    `.DocSearch-Hit-icon--start`, which top-aligns the icon; recent
    conversations use it
  - The Ask AI button icon centers with `display: inline-flex` instead of
    `margin-block-start`/`align-self` overrides
  - Removed the 2px offset on the Ask AI sources action text
  - `SourcesPanel` accepts `pluralTitleText`. `titleText` is now the singular
    label, and the trigger renders `{count} {label}`
  - `AskAiScreenTranslations` and `ConversationScreenTranslations` expose
    `relatedSourcesTextPlural`
  - Docusaurus adapter: `theme.SearchModal.askAiScreen.relatedSourcesText` is
    now the singular "Source", and the new
    `theme.SearchModal.askAiScreen.relatedSourcesTextPlural` provides "Sources"

- ecd905d: feat(v5): UI and DX updates

  - Rename the Ask AI assistantId option to agentId (adapter theme.SearchModal.askAi.assistantId → agentId)
  - appId and apiKey moved up into @docsearch/core, so they're configured once and shared
  - Removed the indexName prop from the Sidepanel
  - Facet defaults can now be read from the index searchParameters
  - Restored nested grouping of search results

- ecd905d: Surface Agent Studio cost-control errors and block prompts until the user can recover. [#2878](https://github.com/algolia/docsearch/pull/2878)
- ecd905d: Prevent the slash search shortcut from intercepting key events on focused buttons.
- ecd905d: Recognize current Agent Studio conversation-depth error messages.
- ecd905d: Align Ask AI dynamic indices with Agent Studio completions: `askAi.indices` is now `string[]` (index names only). Use `askAi.searchParameters` for per-index runtime overrides.
- ecd905d: Stop over-truncating mobile snippets and allow long search hits to wrap.
- ecd905d: fix(askai): Ask AI fixes for v5

  - `getMessageContent` now joins every assistant text part instead of stopping
    at the first one, so copying an answer that interleaves text with tool calls
    returns the complete response (#2782)
  - Key Ask AI conversation storage by `appId` instead of `indexName`, fixes
    triggering a new conversation in hybrid mode
  - Negative feedback panel is labelled with `aria-labelledby` and reason chips
    expose selection via `aria-pressed` (styling moved off the
    `--selected` modifier)
  - `Popover.Trigger` forwards refs, fixes sources panel not showing in some cases
  - Add `--docsearch-error-soft-color`, `--docsearch-error-text-color`, and
    `--docsearch-code-block-background` variables; restyle the Ask AI error panel
    and markdown code blocks to use them

  ```

  ```

- ecd905d: Sanitize Ask AI Markdown HTML and URLs before rendering to prevent XSS.
- ecd905d: fix(askai): support Agent Studio's batched MCP search tool

  The Algolia MCP search tool can now issue multiple queries in a single tool
  call (`queries[]`), which previously rendered as an empty query and broke
  consecutive tool-call aggregation.

  - `AlgoliaMCPSearchTool["input"]` accepts both the legacy single-query shape
    and the new batched `queries[]` shape, and tolerates a missing `output`
  - New `getSearchToolQueries()` helper normalizes query extraction across
    `searchIndex`, batched MCP, and legacy MCP tool parts
  - `ToolCall` renders one tool state per query for both `input-available` and
    `output-available` states
  - `groupConsecutiveToolResults` reuses the shared helper so batched calls
    aggregate correctly
  - Fix `AggregatedSearchBlock` keyboard handler comparing `e.key === 'enter'`,
    which never matched and made query chips unusable via keyboard

- ecd905d: feat(v5): add customizable footer action

  - New `footerAction` prop renders a custom action in the modal footer,
    before the Algolia logo, inside `.DocSearch-Footer-Action`
  - `@docsearch/js` supports `footerAction` via template patterns (html helper,
    JSX, or function-based)
  - Fixes typing differences between `@docsearch/react` and `@docsearch/js`
  - Restyle the footer with a `.DocSearch-Footer-Actions` wrapper

- ecd905d: Align CSS class and animation names with the `DocSearch-` naming convention.

  - The `shimmer` utility class is now `DocSearch-shimmer`
  - Fixed a typo in `DocSearck-AskAiScreen-MessageContent-Stopped`, now
    `DocSearch-AskAiScreen-MessageContent-Stopped`
  - Keyframes renamed to kebab-case: `shimmerText` → `shimmer-text`,
    `slideDown` → `slide-down`, `fadeIn` → `fade-in`
  - Dark theme selectors use `:root[data-theme='dark']` instead of
    `html[data-theme='dark']`
  - Dropped redundant type qualifiers from `.DocSearch-Hits-padded` and
    `.DocSearch-Hit-Select-Icon` selectors, slightly lowering their specificity

  If you override these classes or keyframes in custom styles, update your
  selectors accordingly.

- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
- Updated dependencies [ecd905d]
  - @docsearch/css@5.0.0
  - @docsearch/core@5.0.0

## 5.0.0-beta.4

### Patch Changes

- ee9fddb: Surface Agent Studio cost-control errors and block prompts until the user can recover. [#2878](https://github.com/algolia/docsearch/pull/2878)
- Updated dependencies [ee9fddb]
  - @docsearch/css@5.0.0-beta.4
  - @docsearch/core@5.0.0-beta.4

## 5.0.0-beta.3

### Patch Changes

- 3f74c33: Prevent the slash search shortcut from intercepting key events on focused buttons.
- b33a7f7: Recognize current Agent Studio conversation-depth error messages.
- fe4d0c2: Align Ask AI dynamic indices with Agent Studio completions: `askAi.indices` is now `string[]` (index names only). Use `askAi.searchParameters` for per-index runtime overrides.
- 4e44b55: Stop over-truncating mobile snippets and allow long search hits to wrap.
- 9a1b3e4: Sanitize Ask AI Markdown HTML and URLs before rendering to prevent XSS.
- b28bc84: feat(v5): add customizable footer action

  - New `footerAction` prop renders a custom action in the modal footer,
    before the Algolia logo, inside `.DocSearch-Footer-Action`
  - `@docsearch/js` supports `footerAction` via template patterns (html helper,
    JSX, or function-based)
  - Fixes typing differences between `@docsearch/react` and `@docsearch/js`
  - Restyle the footer with a `.DocSearch-Footer-Actions` wrapper

- Updated dependencies [3f74c33]
- Updated dependencies [4e44b55]
- Updated dependencies [b28bc84]
  - @docsearch/core@5.0.0-beta.3
  - @docsearch/css@5.0.0-beta.3

## 5.0.0-beta.2

### Patch Changes

- 5eac1fd: feat(v5): General UI styling updates and fixes

  - New `--docsearch-font-family` variable, used by the search button, keyboard
    keys, modal, and sidepanel. It replaces the system font stacks that were
    duplicated across `sidepanel.css` and `button.css`, so overriding one
    variable now themes every DocSearch surface
  - The search input and modal heading are `1rem` at every breakpoint
    (previously `0.875rem` with a mobile-only override)
  - `.DocSearch-Title` uses `line-height: 1.5em` instead of `0.5em` and adds
    `overflow-wrap: anywhere`, so long titles wrap instead of overlapping (#2908)
  - Hit icon `svg` sizing moved into `.DocSearch-Hit-icon`. The
    `.DocSearch-Hit-icon--small` modifier is replaced by
    `.DocSearch-Hit-icon--start`, which top-aligns the icon; recent
    conversations use it
  - The Ask AI button icon centers with `display: inline-flex` instead of
    `margin-block-start`/`align-self` overrides
  - Removed the 2px offset on the Ask AI sources action text
  - `SourcesPanel` accepts `pluralTitleText`. `titleText` is now the singular
    label, and the trigger renders `{count} {label}`
  - `AskAiScreenTranslations` and `ConversationScreenTranslations` expose
    `relatedSourcesTextPlural`
  - Docusaurus adapter: `theme.SearchModal.askAiScreen.relatedSourcesText` is
    now the singular "Source", and the new
    `theme.SearchModal.askAiScreen.relatedSourcesTextPlural` provides "Sources"

- 4f6b5b1: feat(v5): UI and DX updates

  - Rename the Ask AI assistantId option to agentId (adapter theme.SearchModal.askAi.assistantId → agentId)
  - appId and apiKey moved up into @docsearch/core, so they're configured once and shared
  - Removed the indexName prop from the Sidepanel
  - Facet defaults can now be read from the index searchParameters
  - Restored nested grouping of search results

- 9fe6738: fix(askai): Ask AI fixes for v5

  - `getMessageContent` now joins every assistant text part instead of stopping
    at the first one, so copying an answer that interleaves text with tool calls
    returns the complete response (#2782)
  - Key Ask AI conversation storage by `appId` instead of `indexName`, fixes
    triggering a new conversation in hybrid mode
  - Negative feedback panel is labelled with `aria-labelledby` and reason chips
    expose selection via `aria-pressed` (styling moved off the
    `--selected` modifier)
  - `Popover.Trigger` forwards refs, fixes sources panel not showing in some cases
  - Add `--docsearch-error-soft-color`, `--docsearch-error-text-color`, and
    `--docsearch-code-block-background` variables; restyle the Ask AI error panel
    and markdown code blocks to use them

  ```

  ```

- Updated dependencies [5eac1fd]
- Updated dependencies [4f6b5b1]
- Updated dependencies [9fe6738]
  - @docsearch/css@5.0.0-beta.2
  - @docsearch/core@5.0.0-beta.2

## 5.0.0-beta.1

### Patch Changes

- f8e0678: fix(askai): support Agent Studio's batched MCP search tool

  The Algolia MCP search tool can now issue multiple queries in a single tool
  call (`queries[]`), which previously rendered as an empty query and broke
  consecutive tool-call aggregation.

  - `AlgoliaMCPSearchTool["input"]` accepts both the legacy single-query shape
    and the new batched `queries[]` shape, and tolerates a missing `output`
  - New `getSearchToolQueries()` helper normalizes query extraction across
    `searchIndex`, batched MCP, and legacy MCP tool parts
  - `ToolCall` renders one tool state per query for both `input-available` and
    `output-available` states
  - `groupConsecutiveToolResults` reuses the shared helper so batched calls
    aggregate correctly
  - Fix `AggregatedSearchBlock` keyboard handler comparing `e.key === 'enter'`,
    which never matched and made query chips unusable via keyboard

- 09861c8: Align CSS class and animation names with the `DocSearch-` naming convention.

  - The `shimmer` utility class is now `DocSearch-shimmer`
  - Fixed a typo in `DocSearck-AskAiScreen-MessageContent-Stopped`, now
    `DocSearch-AskAiScreen-MessageContent-Stopped`
  - Keyframes renamed to kebab-case: `shimmerText` → `shimmer-text`,
    `slideDown` → `slide-down`, `fadeIn` → `fade-in`
  - Dark theme selectors use `:root[data-theme='dark']` instead of
    `html[data-theme='dark']`
  - Dropped redundant type qualifiers from `.DocSearch-Hits-padded` and
    `.DocSearch-Hit-Select-Icon` selectors, slightly lowering their specificity

  If you override these classes or keyframes in custom styles, update your
  selectors accordingly.

- Updated dependencies [09861c8]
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
