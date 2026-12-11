import { type JSX, type ReactNode, createElement } from 'react';

import type { StoredDocSearchHit } from './types';
import { decodeHtmlEntities } from './utils/decodeHtmlEntities';
import { getNestedValue } from './utils/getNestedValue';

const HIGHLIGHT_PRE_TAG = '<mark>';
const HIGHLIGHT_POST_TAG = '</mark>';

function renderSnippetValue(value: string): ReactNode {
  const parts: ReactNode[] = [];
  let cursor = 0;
  let key = 0;

  while (cursor < value.length) {
    const openIndex = value.indexOf(HIGHLIGHT_PRE_TAG, cursor);
    if (openIndex === -1) {
      parts.push(decodeHtmlEntities(value.slice(cursor)));
      break;
    }

    const contentStart = openIndex + HIGHLIGHT_PRE_TAG.length;
    const closeIndex = value.indexOf(HIGHLIGHT_POST_TAG, contentStart);
    if (closeIndex === -1) {
      parts.push(decodeHtmlEntities(value.slice(cursor)));
      break;
    }

    if (openIndex > cursor) {
      parts.push(decodeHtmlEntities(value.slice(cursor, openIndex)));
    }

    parts.push(
      createElement(
        'mark',
        { key: key++ },
        decodeHtmlEntities(value.slice(contentStart, closeIndex))
      )
    );

    cursor = closeIndex + HIGHLIGHT_POST_TAG.length;
  }

  return parts;
}

interface SnippetProps<TItem> {
  hit: TItem;
  attribute: string;
  tagName?: string;
  [prop: string]: unknown;
}

export function Snippet<TItem extends StoredDocSearchHit>({
  hit,
  attribute,
  tagName = 'span',
  ...rest
}: SnippetProps<TItem>): JSX.Element {
  const snippetValue = getNestedValue(hit, `_snippetResult.${attribute}.value`);

  if (typeof snippetValue === 'string' && snippetValue) {
    return createElement(tagName, rest, renderSnippetValue(snippetValue));
  }

  const rawValue = getNestedValue(hit, attribute);
  const text =
    typeof rawValue === 'string' || typeof rawValue === 'number'
      ? decodeHtmlEntities(String(rawValue))
      : null;

  return createElement(tagName, rest, text);
}
