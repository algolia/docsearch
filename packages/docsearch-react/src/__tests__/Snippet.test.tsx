import { cleanup, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import '@testing-library/jest-dom/vitest';

import { Snippet } from '../Snippet';
import { createStoredSearches } from '../stored-searches';
import type { StoredDocSearchHit } from '../types';

const XSS_PAYLOAD = '<img src=x onerror="window.__xss = true">';

function createStoredHit(
  overrides: Partial<StoredDocSearchHit['hierarchy']> = {},
  content: string | null = null,
  type: StoredDocSearchHit['type'] = 'lvl1'
): StoredDocSearchHit {
  return {
    objectID: '1',
    content,
    url: '/1',
    url_without_anchor: '/1',
    type,
    anchor: null,
    hierarchy: {
      lvl0: 'Docs',
      lvl1: 'Installation',
      lvl2: null,
      lvl3: null,
      lvl4: null,
      lvl5: null,
      lvl6: null,
      ...overrides,
    },
  };
}

describe('Snippet', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders a raw hit value as text without creating elements', () => {
    const { container } = render(
      <Snippet
        hit={createStoredHit({ lvl1: XSS_PAYLOAD })}
        attribute="hierarchy.lvl1"
      />
    );

    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe(XSS_PAYLOAD);
  });

  it('does not double-encode already-encoded raw values', () => {
    const { container } = render(
      <Snippet
        hit={createStoredHit({ lvl1: '&lt;X&gt;' })}
        attribute="hierarchy.lvl1"
      />
    );

    expect(container.textContent).toBe('<X>');
  });

  it('decodes numeric and common named HTML entities in raw values without creating elements', () => {
    const { container } = render(
      <Snippet
        hit={createStoredHit({
          lvl1: 'Let&#39;s use &#60;X&#62; &mdash; A&nbsp;B &copy; &#x3c;b&#x3e;',
        })}
        attribute="hierarchy.lvl1"
      />
    );

    expect(container.querySelector('b')).toBeNull();
    expect(container.textContent).toBe(
      "Let's use <X> \u2014 A\u00a0B \u00a9 <b>"
    );
  });

  it('does not decode an escaped entity twice', () => {
    const { container } = render(
      <Snippet
        hit={createStoredHit({ lvl1: '&amp;lt;b&amp;gt;' })}
        attribute="hierarchy.lvl1"
      />
    );

    expect(container.textContent).toBe('&lt;b&gt;');
    expect(container.querySelector('b')).toBeNull();
  });

  it('keeps <mark> highlights from _snippetResult', () => {
    const hit = {
      ...createStoredHit(),
      _snippetResult: {
        hierarchy: {
          lvl1: { value: '<mark>Install</mark>ation', matchLevel: 'partial' },
        },
      },
    };

    const { container } = render(
      <Snippet hit={hit} attribute="hierarchy.lvl1" />
    );

    expect(container.querySelector('mark')).toHaveTextContent('Install');
    expect(container.textContent).toBe('Installation');
  });

  it('escapes HTML inside and next to <mark> highlights in _snippetResult', () => {
    const hit = {
      ...createStoredHit(),
      _snippetResult: {
        hierarchy: {
          lvl1: {
            value: `<mark>Install</mark> ${XSS_PAYLOAD} <mark>${XSS_PAYLOAD}</mark> <mark onmouseover="alert(1)">x</mark>`,
            matchLevel: 'partial',
          },
        },
      },
    };

    const { container } = render(
      <Snippet hit={hit} attribute="hierarchy.lvl1" />
    );

    expect(container.querySelector('img')).toBeNull();
    const marks = container.querySelectorAll('mark');
    expect(marks).toHaveLength(2);
    expect(marks[0].textContent).toBe('Install');
    expect(marks[1].textContent).toBe(XSS_PAYLOAD);
    expect(container.textContent).toBe(
      `Install ${XSS_PAYLOAD} ${XSS_PAYLOAD} <mark onmouseover="alert(1)">x</mark>`
    );
  });

  it('decodes HTML entities and preserves unclosed <mark> tags in _snippetResult', () => {
    const hit = {
      ...createStoredHit(),
      _snippetResult: {
        hierarchy: {
          lvl1: {
            value: 'Let&#39;s <mark>&lt;use&gt;</mark> <mark>unclosed',
            matchLevel: 'partial',
          },
        },
      },
    };

    const { container } = render(
      <Snippet hit={hit} attribute="hierarchy.lvl1" />
    );

    const marks = container.querySelectorAll('mark');
    expect(marks).toHaveLength(1);
    expect(marks[0].textContent).toBe('<use>');
    expect(container.textContent).toBe("Let's <use> <mark>unclosed");
  });

  it('escapes stored content searches reloaded from localStorage', () => {
    const storageKey = '__DOCSEARCH_SNIPPET_TEST__';
    const hit = {
      ...createStoredHit({}, XSS_PAYLOAD, 'content'),
      _snippetResult: {
        content: { value: '<mark>safe</mark>', matchLevel: 'full' },
      },
    };

    try {
      createStoredSearches({ key: storageKey }).add(hit);
      const [reloaded] = createStoredSearches({ key: storageKey }).getAll();

      const { container } = render(
        <Snippet hit={reloaded} attribute="content" />
      );

      expect(container.querySelector('img')).toBeNull();
      expect(container.textContent).toBe(XSS_PAYLOAD);
    } finally {
      window.localStorage.removeItem(storageKey);
    }
  });

  it('falls back to the raw value when _snippetResult value is empty', () => {
    const hit = {
      ...createStoredHit({ lvl1: XSS_PAYLOAD }),
      _snippetResult: {
        hierarchy: {
          lvl1: { value: '', matchLevel: 'none' },
        },
      },
    };

    const { container } = render(
      <Snippet hit={hit} attribute="hierarchy.lvl1" />
    );

    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe(XSS_PAYLOAD);
  });

  it('does not produce inline highlights from _highlightResult alone', () => {
    const hit = {
      ...createStoredHit({ lvl1: 'Installation' }),
      _highlightResult: {
        hierarchy: {
          lvl1: {
            value: '<mark>Install</mark>ation',
            matchLevel: 'partial',
            matchedWords: ['install'],
          },
        },
      },
    };

    const { container } = render(
      <Snippet hit={hit} attribute="hierarchy.lvl1" />
    );

    expect(container.querySelector('mark')).toBeNull();
    expect(container.textContent).toBe('Installation');
  });

  it('escapes hierarchy.lvl0, which is not snippeted', () => {
    const { container } = render(
      <Snippet
        hit={createStoredHit({ lvl0: XSS_PAYLOAD })}
        attribute="hierarchy.lvl0"
      />
    );

    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toBe(XSS_PAYLOAD);
  });

  it('renders an empty element when the attribute is null or missing', () => {
    const { container: nullContainer } = render(
      <Snippet hit={createStoredHit()} attribute="hierarchy.lvl3" />
    );
    expect(nullContainer.querySelector('span')).toBeEmptyDOMElement();

    const { container: missingContainer } = render(
      <Snippet hit={createStoredHit()} attribute="hierarchy.nonexistent" />
    );
    expect(missingContainer.querySelector('span')).toBeEmptyDOMElement();
  });

  it('renders numeric raw values including 0', () => {
    const hit = { ...createStoredHit(), order: 0 };
    const { container } = render(<Snippet hit={hit} attribute="order" />);

    expect(container.textContent).toBe('0');
  });
});
