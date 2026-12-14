import { describe, expect, it } from 'vitest';

import { parseMarkdownToSafeHtml } from '../markdown';

function toFragment(html: string): DocumentFragment {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content;
}

describe('parseMarkdownToSafeHtml', () => {
  it('escapes raw HTML so event handlers cannot run', () => {
    const html = parseMarkdownToSafeHtml('<img src=x onerror=alert(1)>');
    expect(html).not.toMatch(/<img\b/i);
    expect(html).toContain('&lt;img');
    // Attribute text may remain, but must not form a real HTML tag
    expect(html).toBe('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('escapes inline script tags', () => {
    const html = parseMarkdownToSafeHtml('a <script>alert(1)</script> b');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('does not emit javascript: links', () => {
    const html = parseMarkdownToSafeHtml(`[click](javascript${':'}alert(1))`);
    expect(html).not.toContain(`javascript${':'}`);
    expect(html).not.toContain('<a ');
    expect(html).toContain('click');
  });

  it('does not emit javascript: images', () => {
    const html = parseMarkdownToSafeHtml(`![x](javascript${':'}alert(1))`);
    expect(html).not.toContain(`javascript${':'}`);
    expect(html).not.toContain('<img');
  });

  it('keeps safe markdown links and formatting', () => {
    const html = parseMarkdownToSafeHtml(
      'See [DocSearch](https://docsearch.algolia.com) and **bold**'
    );
    expect(html).toContain('href="https://docsearch.algolia.com"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('<strong>bold</strong>');
  });

  it('still renders fenced code blocks with escaped content', () => {
    const html = parseMarkdownToSafeHtml('```js\nconst x = "<script>"\n```');
    expect(html).toContain('DocSearch-CodeSnippet');
    expect(html).toContain('language-js');
    expect(html).toContain('&lt;script&gt;');
    expect(toFragment(html).querySelector('code')?.textContent).toBe(
      'const x = "<script>"'
    );
  });

  it('preserves entities and comparison operators in prose text', () => {
    const html = parseMarkdownToSafeHtml('A &amp; B and a < b');
    expect(toFragment(html).textContent?.trim()).toBe('A & B and a < b');
  });

  it.each([
    ['data', `[x](data${':'}text/html;base64,PHNjcmlwdD4=)`],
    ['vbscript', `[x](vbscript${':'}msgbox(1))`],
    [
      'data image',
      `![x](data${':'}image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+/)`,
    ],
  ])('does not emit %s URLs', (_, input) => {
    const html = parseMarkdownToSafeHtml(input);
    expect(html).not.toContain('href=');
    expect(html).not.toContain('src=');
    expect(html).not.toMatch(/<svg\b/i);
  });

  it('does not emit an executable link from an entity-encoded scheme', () => {
    const html = parseMarkdownToSafeHtml(`[x](javascript&#58;alert(1))`);
    const link = toFragment(html).querySelector('a');
    const protocol = link
      ? new URL(link.getAttribute('href') ?? '', 'https://example.com').protocol
      : '';
    expect(protocol).not.toBe(`javascript${':'}`);
  });

  it.each([
    ['<pre>', 'a <pre> <svg/onload=alert(1)> b'],
    ['<script>', 'a <script> <svg/onload=alert(1)> b'],
  ])('escapes injected HTML following an inline %s tag', (_, input) => {
    const html = parseMarkdownToSafeHtml(input);
    const fragment = toFragment(html);
    expect(fragment.querySelector('svg')).toBeNull();
    expect(fragment.querySelector('script')).toBeNull();
    expect(fragment.querySelector('pre')).toBeNull();
  });

  it('does not allow attribute breakout via link title', () => {
    const html = parseMarkdownToSafeHtml(
      '[x](https://example.com "a\\" onmouseover=\\"alert(1)")'
    );
    const link = toFragment(html).querySelector('a');
    expect(link?.getAttributeNames()).not.toContain('onmouseover');
    expect(link?.getAttribute('title')).toBe('a" onmouseover="alert(1)');
  });

  it('does not allow HTML breakout via image alt text', () => {
    const html = parseMarkdownToSafeHtml(
      '![x"><img src=y onerror=alert(1)>](https://example.com/a.png)'
    );
    const images = toFragment(html).querySelectorAll('img');
    expect(images).toHaveLength(1);
    expect(images[0].getAttributeNames()).not.toContain('onerror');
  });

  it('escapes raw HTML blocks', () => {
    const html = parseMarkdownToSafeHtml(
      '<div onclick="alert(1)">\nhi\n</div>'
    );
    expect(html).not.toMatch(/<div\b/i);
    expect(html).toContain('&lt;div');
  });

  it('renders GFM autolinks with safe link attributes', () => {
    const html = parseMarkdownToSafeHtml('Visit https://docsearch.algolia.com');
    expect(html).toContain('href="https://docsearch.algolia.com"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('does not allow HTML breakout via fenced-code lang', () => {
    const html = parseMarkdownToSafeHtml(
      '```"><img src=x onerror=alert(1)>\nx\n```'
    );
    expect(html).not.toMatch(/<img\b/i);
    expect(html).not.toContain('onerror=alert');
    expect(html).not.toContain('language-">');
  });
});
