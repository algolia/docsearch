const NAMED_ENTITIES = new Map<string, string>([
  ['lt', '<'],
  ['LT', '<'],
  ['gt', '>'],
  ['GT', '>'],
  ['quot', '"'],
  ['QUOT', '"'],
  ['apos', "'"],
  ['amp', '&'],
  ['AMP', '&'],
  ['nbsp', '\u00a0'],
  ['copy', '\u00a9'],
  ['COPY', '\u00a9'],
  ['reg', '\u00ae'],
  ['REG', '\u00ae'],
  ['trade', '\u2122'],
  ['hellip', '\u2026'],
  ['mdash', '\u2014'],
  ['ndash', '\u2013'],
  ['lsquo', '\u2018'],
  ['rsquo', '\u2019'],
  ['ldquo', '\u201c'],
  ['rdquo', '\u201d'],
  ['laquo', '\u00ab'],
  ['raquo', '\u00bb'],
  ['bull', '\u2022'],
  ['middot', '\u00b7'],
  ['times', '\u00d7'],
  ['divide', '\u00f7'],
  ['plusmn', '\u00b1'],
  ['rarr', '\u2192'],
  ['larr', '\u2190'],
  ['uarr', '\u2191'],
  ['darr', '\u2193'],
  ['harr', '\u2194'],
  ['rArr', '\u21d2'],
  ['lArr', '\u21d0'],
  ['uArr', '\u21d1'],
  ['dArr', '\u21d3'],
  ['hArr', '\u21d4'],
  ['deg', '\u00b0'],
  ['sect', '\u00a7'],
  ['para', '\u00b6'],
  ['euro', '\u20ac'],
  ['pound', '\u00a3'],
  ['yen', '\u00a5'],
  ['cent', '\u00a2'],
]);

function decodeEntity(
  match: string,
  hex: string | undefined,
  dec: string | undefined,
  named: string | undefined
): string {
  if (named !== undefined) {
    return NAMED_ENTITIES.get(named) ?? match;
  }

  const cp = hex ? parseInt(hex, 16) : parseInt(dec ?? '', 10);
  if (
    !Number.isFinite(cp) ||
    cp <= 0 ||
    cp > 0x10ffff ||
    (cp >= 0xd800 && cp <= 0xdfff)
  ) {
    return match;
  }

  return String.fromCodePoint(cp);
}

export function decodeHtmlEntities(text: string): string {
  if (!text.includes('&')) {
    return text;
  }

  return text.replace(/&(?:#x([0-9a-f]+)|#([0-9]+)|([a-z]+));/gi, decodeEntity);
}
