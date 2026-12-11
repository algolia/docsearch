const NAMED_ENTITIES: Record<string, string> = {
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  amp: '&',
};

function decodeEntity(
  match: string,
  hex: string | undefined,
  dec: string | undefined,
  named: string | undefined
): string {
  if (named !== undefined) {
    return NAMED_ENTITIES[named.toLowerCase()] ?? match;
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

  return text.replace(
    /&(?:#x([0-9a-f]+)|#([0-9]+)|(lt|gt|quot|apos|amp));/gi,
    decodeEntity
  );
}
