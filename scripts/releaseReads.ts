import { setTimeout as delay } from 'node:timers/promises';

export async function readPublication(
  name: string,
  version: string,
  read: (url: string) => Promise<Response> = fetch
) {
  const registry = 'https://registry.npmjs.org';
  const encoded = name.replace('/', '%2F');
  const url = `${registry}/${encoded}/${version}`;
  let response = await read(url);
  for (const wait of [250, 750]) {
    if (response.status !== 404 && response.status < 500) break;
    await delay(wait);
    response = await read(url);
  }
  if (response.status === 404) {
    return { published: undefined, shouldBeLatest: false };
  }
  if (!response.ok) throw new Error(`npm returned ${response.status}`);
  const published: { gitHead?: string } = await response.json();
  let shouldBeLatest = false;
  if (name === '@docsearch/react' && !version.includes('-')) {
    const tags = await read(`${registry}/-/package/${encoded}/dist-tags`);
    if (!tags.ok) throw new Error(`npm dist-tags returned ${tags.status}`);
    const { latest }: { latest: string } = await tags.json();
    shouldBeLatest = latest === version;
  }
  return { published, shouldBeLatest };
}

interface GitObject {
  type: string;
  sha: string;
}

export async function resolveTag(
  object: GitObject | undefined,
  lookup: (sha: string) => Promise<GitObject>
) {
  if (!object) return undefined;
  let target = object;
  while (target.type === 'tag') {
    target = await lookup(target.sha);
  }
  if (target.type !== 'commit')
    throw new Error('Tag does not point to a commit');
  return target.sha;
}
