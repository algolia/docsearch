import { expect, it, vi } from 'vitest';

import { reconcile } from '../scripts/reconcile';
import { readPublication, resolveTag } from '../scripts/releaseReads';

const sha = 'release-commit';
const react = '@docsearch/react@5.3.0';
const core = '@docsearch/core@5.3.0';

it('retries a version that is not yet visible on npm', async () => {
  const read = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ gitHead: sha }));
  expect(await readPublication('@docsearch/core', '5.3.0', read)).toMatchObject(
    {
      published: { gitHead: sha },
    }
  );
});

it('reads only the requested version and fetches dist-tags for stable React', async () => {
  const read = vi.fn((url: string) =>
    Promise.resolve(
      Response.json(
        url.endsWith('/dist-tags') ? { latest: '5.3.0' } : { gitHead: sha }
      )
    )
  );
  await readPublication('@docsearch/core', '5.3.0', read);
  expect(
    await readPublication('@docsearch/react', '5.3.0', read)
  ).toMatchObject({
    published: { gitHead: sha },
    shouldBeLatest: true,
  });
  expect(read.mock.calls.flat()).toEqual([
    'https://registry.npmjs.org/@docsearch%2Fcore/5.3.0',
    'https://registry.npmjs.org/@docsearch%2Freact/5.3.0',
    'https://registry.npmjs.org/-/package/@docsearch%2Freact/dist-tags',
  ]);
});

it('resolves annotated tags to the underlying commit', async () => {
  const lookup = vi.fn(() => Promise.resolve({ type: 'commit', sha }));
  expect(await resolveTag({ type: 'tag', sha: 'annotation' }, lookup)).toBe(
    sha
  );
  expect(lookup).toHaveBeenCalledWith('annotation');
});

function registry() {
  const published = new Map<string, { gitHead?: string }>([
    [core, { gitHead: sha }],
    [react, { gitHead: sha }],
  ]);
  const releases = new Set<string>();
  const tags = new Map<string, string>();
  let latest = '@docsearch/react@5.1.2';
  const api = {
    inspect: (tag: string) =>
      Promise.resolve({
        published: published.get(tag),
        released: releases.has(tag),
        target: tags.get(tag),
        latest: latest === tag,
        shouldBeLatest: tag === react,
      }),
    create: (tag: string, promote: boolean) => {
      tags.set(tag, sha);
      releases.add(tag);
      if (promote) latest = tag;
      return Promise.resolve();
    },
    promote: (tag: string) => {
      latest = tag;
      return Promise.resolve();
    },
  };
  return {
    published,
    releases,
    tags,
    api,
    run: (dry = false) => reconcile([core, react], sha, dry, api),
  };
}

it('recovers a partial npm publish on a fresh runner and skips completed releases', async () => {
  const { published, releases, run } = registry();
  published.delete(core);
  expect((await run()).failed).toHaveLength(1);
  expect([...releases]).toEqual([react]);
  published.set(core, { gitHead: sha });
  expect(await run()).toMatchObject({
    created: [core],
    skipped: [react],
    failed: [],
  });
  expect((await run()).skipped).toEqual([core, react]);
});

it('blocks creation and promotion without matching npm commits', async () => {
  const { api, published, releases, tags, run } = registry();
  published.set(core, {});
  published.set(react, { gitHead: 'other' });
  releases.add(react);
  tags.set(react, sha);

  expect((await run()).failed).toHaveLength(2);
  expect(releases.has(core)).toBe(false);
  expect((await api.inspect(react)).latest).toBe(false);
});

it('fails verification if npm stops reporting gitHead after creation', async () => {
  const { api, published, run } = registry();
  const create = api.create;
  api.create = async (tag, latest) => {
    await create(tag, latest);
    if (tag === core) published.set(core, {});
  };
  expect(await run()).toMatchObject({
    created: [react],
    failed: [expect.stringContaining('gitHead')],
  });
});

it('previews missing releases without writing and rejects conflicting remote tags', async () => {
  const { tags, releases, run } = registry();
  tags.set(core, 'wrong');
  expect(await run(true)).toMatchObject({
    planned: [react],
    failed: [expect.stringContaining(core)],
  });
  expect(releases.size).toBe(0);
  expect((await run()).failed).toHaveLength(1);
  expect(tags.get(core)).toBe('wrong');
});

it('retries delayed release visibility without repeating the write', async () => {
  const { api, run } = registry();
  const inspect = api.inspect;
  const create = vi.spyOn(api, 'create');
  let delayed = true;
  api.inspect = async (tag) => {
    const state = await inspect(tag);
    if (delayed && state.released) {
      delayed = false;
      return { ...state, released: false, target: undefined };
    }
    return state;
  };
  expect((await run()).failed).toEqual([]);
  expect(create).toHaveBeenCalledTimes(2);
});

it('detects a missing tag after creation and continues after GitHub failures', async () => {
  const { api, releases, run } = registry();
  api.create = (tag) => {
    if (tag === core) throw new Error('GitHub unavailable');
    releases.add(tag);
    return Promise.resolve();
  };
  expect((await run()).failed).toHaveLength(2);
  expect(releases.has(react)).toBe(true);
});

it('repairs Latest on retry but never promotes a historical version', async () => {
  const { api, run } = registry();
  const inspect = api.inspect;
  api.inspect = async (tag) => ({
    ...(await inspect(tag)),
    shouldBeLatest: false,
  });
  expect((await run()).failed).toEqual([]);
  expect((await inspect(react)).latest).toBe(false);
  api.inspect = inspect;
  expect((await run()).failed).toEqual([]);
  expect((await inspect(react)).latest).toBe(true);
});
