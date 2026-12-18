import React, { act, useEffect, useState, type ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import SearchBar from '../theme/SearchBar';

const executionEnv = vi.hoisted(() => ({ canUseDOM: false }));

vi.mock('@docusaurus/ExecutionEnvironment', () => ({
  default: executionEnv,
}));

vi.mock('@docusaurus/useIsBrowser', () => ({
  default: function useIsBrowser(): boolean {
    const [isBrowser, setIsBrowser] = useState(false);
    useEffect(() => {
      setIsBrowser(true);
    }, []);
    return isBrowser;
  },
}));

vi.mock('@docusaurus/Head', () => ({
  default: ({ children }: { children?: ReactNode }) =>
    React.createElement(React.Fragment, null, children),
}));

vi.mock('@docusaurus/Link', () => ({
  default: ({ children, to }: { children?: ReactNode; to: string }) =>
    React.createElement('a', { href: to }, children),
}));

vi.mock('@docusaurus/router', () => ({
  useHistory: () => ({ push: vi.fn() }),
}));

vi.mock('@docusaurus/theme-common', () => ({
  isRegexpStringMatch: () => false,
}));

vi.mock('@docusaurus/theme-common/internal', () => ({
  DEFAULT_SEARCH_TAG: 'default',
  useContextualSearchFilters: () => ({ facetFilters: [] }),
}));

vi.mock('@docusaurus/Translate', () => ({
  default: ({ children }: { children?: ReactNode }) =>
    React.createElement(React.Fragment, null, children),
}));

vi.mock('@docusaurus/useBaseUrl', () => ({
  default: (url: string) => url,
  useBaseUrlUtils: () => ({ withBaseUrl: (url: string) => url }),
}));

vi.mock('@docusaurus/plugin-content-docs/client', () => ({
  useActiveDocContext: () => ({ activeVersion: undefined }),
  useActivePlugin: () => undefined,
  useDocsContextualSearchTags: () => [],
  useLatestVersion: () => undefined,
}));

vi.mock('@docusaurus/useDocusaurusContext', () => ({
  default: () => ({
    i18n: { currentLocale: 'en' },
    siteMetadata: { docusaurusVersion: '3.10.2' },
    siteConfig: {
      themeConfig: {
        docsearch: {
          appId: 'TEST_APP_ID',
          apiKey: 'TEST_API_KEY',
          indices: ['TEST_INDEX'],
          askAi: {
            agentId: 'TEST_AGENT_ID',
            indexName: 'TEST_INDEX',
            apiKey: 'TEST_API_KEY',
            appId: 'TEST_APP_ID',
          },
          sidePanel: {
            variant: 'inline',
          },
          searchPage: false,
        },
      },
    },
  }),
}));

vi.mock('@theme/SearchTranslations', () => ({
  default: {
    button: { buttonText: 'Search', buttonAriaLabel: 'Search' },
    modal: {},
  },
}));

vi.mock('@docsearch/core', () => ({
  DocSearch: ({ children }: { children?: ReactNode }) =>
    React.createElement(React.Fragment, null, children),
  useDocSearch: () => ({
    closeModal: vi.fn(),
    isModalActive: false,
  }),
}));

vi.mock('@docsearch/modal/button', () => ({
  DocSearchButton: () =>
    React.createElement('button', { type: 'button' }, 'Search'),
}));

vi.mock('@docsearch/sidepanel/button', () => ({
  SidepanelButton: () =>
    React.createElement(
      'button',
      { type: 'button', 'data-testid': 'sidepanel-button' },
      'Ask AI'
    ),
}));

vi.mock('@docsearch/sidepanel/sidepanel', () => ({
  Sidepanel: () => React.createElement('div', { 'data-testid': 'sidepanel' }),
}));

vi.mock('../theme/SearchBar/styles.css', () => ({}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

describe('SearchBar hydration', () => {
  afterEach(() => {
    executionEnv.canUseDOM = false;
    document.body.innerHTML = '';
  });

  it('hydrates without mismatch and renders SidepanelButton after mount when askAi and sidePanel are enabled', () => {
    // 1. SSR pass: DOM is not available
    executionEnv.canUseDOM = false;
    const ssrHtml = renderToString(React.createElement(SearchBar));

    const container = document.createElement('div');
    container.innerHTML = ssrHtml;
    document.body.appendChild(container);

    // 2. Client hydration pass: DOM is now available
    executionEnv.canUseDOM = true;
    const recoverableErrors: unknown[] = [];

    let root: ReturnType<typeof hydrateRoot> | undefined;
    act(() => {
      root = hydrateRoot(container, React.createElement(SearchBar), {
        onRecoverableError(error) {
          recoverableErrors.push(error);
        },
      });
    });

    expect(recoverableErrors).toEqual([]);
    expect(
      container.querySelector('[data-testid="sidepanel-button"]')
    ).not.toBeNull();

    act(() => {
      root?.unmount();
    });
  });
});
