import { describe, it, expect } from 'vitest';

import { decodeHtmlEntities } from '../decodeHtmlEntities';

describe('decodeHtmlEntities', () => {
  it('returns strings without entities unchanged', () => {
    expect(decodeHtmlEntities('plain text')).toBe('plain text');
  });

  it('decodes supported HTML entities', () => {
    expect(decodeHtmlEntities('&lt;div class=&quot;foo&quot;&gt;')).toBe(
      '<div class="foo">'
    );
    expect(decodeHtmlEntities('it&#039;s a test')).toBe("it's a test");
    expect(decodeHtmlEntities('Let&#39;s go &apos;now&apos;')).toBe(
      "Let's go 'now'"
    );
    expect(decodeHtmlEntities('&#60;X&#62; and &#x3c;Y&#X3E;')).toBe(
      '<X> and <Y>'
    );
    expect(decodeHtmlEntities('Search &amp; Discovery')).toBe(
      'Search & Discovery'
    );
  });

  it('does not double-decode escaped entities', () => {
    expect(decodeHtmlEntities('&amp;lt;')).toBe('&lt;');
    expect(decodeHtmlEntities('&amp;amp;')).toBe('&amp;');
    expect(decodeHtmlEntities('&amp;#39;')).toBe('&#39;');
    expect(decodeHtmlEntities('&#38;lt;')).toBe('&lt;');
  });

  it('leaves out-of-range numeric references unchanged', () => {
    expect(decodeHtmlEntities('&#0; &#x110000; &#xD800;')).toBe(
      '&#0; &#x110000; &#xD800;'
    );
  });
});
