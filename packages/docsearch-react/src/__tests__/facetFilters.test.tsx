import {
  render,
  act,
  fireEvent,
  screen,
  cleanup,
  waitFor,
} from '@testing-library/react';
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';

import { DocSearch } from '../DocSearch';
import type { DocSearchProps } from '../DocSearch';

const QUERY = 'install';

interface SearchRequest {
  indexName: string;
  query: string;
  facetFilters?: unknown;
}

type Search = ReturnType<typeof createSearch>;

function createSearch() {
  return vi.fn(({ requests }: { requests: SearchRequest[] }) =>
    Promise.resolve({
      results: requests.map((request) => ({
        index: request.indexName,
        hits: [],
        nbHits: 0,
        facets: { language: { en: 2, fr: 1 } },
      })),
    })
  );
}

/** Opens the modal and types a query. */
async function renderAndSearch(
  props: Pick<DocSearchProps, 'facets' | 'indices'>
): Promise<Search> {
  const search = createSearch();

  render(
    <DocSearch
      appId="woo"
      apiKey="foo"
      transformSearchClient={(searchClient) => ({ ...searchClient, search })}
      {...props}
    />
  );

  await act(async () => {
    fireEvent.click(await screen.findByText('Search'));
  });

  await act(async () => {
    fireEvent.input(await screen.findByPlaceholderText('Search docs'), {
      target: { value: QUERY },
    });
  });

  return search;
}

/**
 * Waits for the last keyword search to send the expected `facetFilters`, one
 * entry per index.
 */
async function expectSentFacetFilters(
  search: Search,
  expected: unknown[]
): Promise<void> {
  await waitFor(() => {
    const requests = search.mock.calls
      .map(([params]) => params.requests)
      .findLast(([request]) => request.query === QUERY);

    expect(requests?.map((request) => request.facetFilters)).toEqual(expected);
  });
}

describe('configured facetFilters', () => {
  afterEach(() => {
    cleanup();
  });

  describe('without facets', () => {
    it('keeps the facetFilters of an index out of the other indices', async () => {
      const search = await renderAndSearch({
        indices: [
          {
            name: 'docs',
            searchParameters: { facetFilters: ['language:en', 'version:v5'] },
          },
          'blog',
        ],
      });

      await expectSentFacetFilters(search, [
        ['language:en', 'version:v5'],
        undefined,
      ]);
    });

    it('keeps a different value of the same attribute on each index', async () => {
      const search = await renderAndSearch({
        indices: [
          { name: 'docs', searchParameters: { facetFilters: ['version:v5'] } },
          { name: 'api', searchParameters: { facetFilters: ['version:v2'] } },
        ],
      });

      await expectSentFacetFilters(search, [['version:v5'], ['version:v2']]);
    });

    it('keeps several exclusions of the same attribute', async () => {
      const facetFilters = ['version:-v3', 'version:-legacy'];

      const search = await renderAndSearch({
        indices: [{ name: 'docs', searchParameters: { facetFilters } }],
      });

      await expectSentFacetFilters(search, [facetFilters]);
    });

    it('keeps several required values of the same attribute', async () => {
      const facetFilters = ['tags:guide', 'tags:react'];

      const search = await renderAndSearch({
        indices: [{ name: 'docs', searchParameters: { facetFilters } }],
      });

      await expectSentFacetFilters(search, [facetFilters]);
    });

    it('keeps an OR group next to an exclusion of the same attribute', async () => {
      const facetFilters = [['tags:guide', 'tags:api'], 'tags:-deprecated'];

      const search = await renderAndSearch({
        indices: [{ name: 'docs', searchParameters: { facetFilters } }],
      });

      await expectSentFacetFilters(search, [facetFilters]);
    });

    it('sends a string facetFilters unchanged', async () => {
      const search = await renderAndSearch({
        indices: [
          { name: 'docs', searchParameters: { facetFilters: 'language:en' } },
        ],
      });

      await expectSentFacetFilters(search, ['language:en']);
    });
  });

  describe('with facets', () => {
    const facets = [{ key: 'language' }];
    // `version` is not an exposed facet: it stays a filter of its own index.
    const indices = [
      {
        name: 'docs',
        searchParameters: { facetFilters: ['language:en', 'version:v5'] },
      },
      'blog',
    ];

    it('preselects the configured value of an exposed facet for every index', async () => {
      const search = await renderAndSearch({ facets, indices });

      expect(
        await screen.findByRole('button', {
          name: 'Clear filter: En (Language)',
        })
      ).toBeInTheDocument();
      await expectSentFacetFilters(search, [
        ['version:v5', 'language:en'],
        ['language:en'],
      ]);
    });

    it('keeps the other filters on their index when a facet value is selected', async () => {
      const search = await renderAndSearch({ facets, indices });

      fireEvent.click(
        await screen.findByRole('button', { name: 'Language, en selected' })
      );
      fireEvent.click(
        await screen.findByRole('menuitemcheckbox', { name: 'Fr' })
      );

      await expectSentFacetFilters(search, [
        ['version:v5', ['language:en', 'language:fr']],
        [['language:en', 'language:fr']],
      ]);
    });

    it('keeps the other filters on their index after clearing the facets', async () => {
      const search = await renderAndSearch({ facets, indices });

      fireEvent.click(await screen.findByRole('button', { name: 'Clear all' }));

      await expectSentFacetFilters(search, [['version:v5'], []]);
    });

    it('keeps several exclusions of an attribute that is not exposed', async () => {
      const search = await renderAndSearch({
        facets,
        indices: [
          {
            name: 'docs',
            searchParameters: {
              facetFilters: ['language:en', 'version:-v3', 'version:-legacy'],
            },
          },
        ],
      });

      await expectSentFacetFilters(search, [
        ['version:-v3', 'version:-legacy', 'language:en'],
      ]);
    });
  });
});
