import { expect, it, vi } from 'vitest';

import { reconcile } from '../scripts/reconcile';
import { readPublication, resolveTag } from '../scripts/releaseReads';

const SHA = 'release-commit';
const REACT = '@docsearch/react@5.3.0';
const CORE = '@docsearch/core@5.3.0';

it('retries a version that is not yet visible on npm', async () => {
  const read = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ gitHead: SHA }));
  expect(await readPublication('@docsearch/core', '5.3.0', read)).toMatchObject(
    {
      published: { gitHead: SHA },
    }
  );
});

it('reads only the requested version and fetches dist-tags for stable React', async () => {
  const read = vi.fn((url: string) =>
    Promise.resolve(
      Response.json(
        url.endsWith('/dist-tags') ? { latest: '5.3.0' } : { gitHead: SHA }
      )
    )
  );
  await readPublication('@docsearch/core', '5.3.0', read);
  expect(
    await readPublication('@docsearch/react', '5.3.0', read)
  ).toMatchObject({
    published: { gitHead: SHA },
    shouldBeLatest: true,
  });
  expect(read.mock.calls.flat()).toEqual([
    'https://registry.npmjs.org/@docsearch%2Fcore/5.3.0',
    'https://registry.npmjs.org/@docsearch%2Freact/5.3.0',
    'https://registry.npmjs.org/-/package/@docsearch%2Freact/dist-tags',
  ]);
});

it('resolves annotated tags to the underlying commit', async () => {
  const lookup = vi.fn(() => Promise.resolve({ type: 'commit', sha: SHA }));
  expect(await resolveTag({ type: 'tag', sha: 'annotation' }, lookup)).toBe(
    SHA
  );
  expect(lookup).toHaveBeenCalledWith('annotation');
});

function registry() {
  const published = new Map<string, { gitHead?: string }>([
    [CORE, { gitHead: SHA }],
    [REACT, { gitHead: SHA }],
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
        shouldBeLatest: tag === REACT,
      }),
    create: (tag: string, promote: boolean) => {
      tags.set(tag, SHA);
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
    run: (dry = false) => reconcile([CORE, REACT], SHA, dry, api),
  };
}

it('fails when npm promotes React during verification so a retry repairs Latest', async () => {
  const { api, run } = registry();
  const inspect = api.inspect;
  let reads = 0;
  api.inspect = async (tag) => {
    const state = await inspect(tag);
    if (tag !== REACT) return state;
    reads += 1;
    return { ...state, shouldBeLatest: reads > 2 };
  };
  expect(await run()).toMatchObject({
    failed: [expect.stringContaining('Latest')],
  });
  expect(await run()).toMatchObject({ promoted: [REACT], failed: [] });
});

function supersededAfter(
  api: ReturnType<typeof registry>['api'],
  method: 'create' | 'promote'
) {
  const inspect = api.inspect;
  const write = api[method];
  let superseded = false;
  api.inspect = async (tag) => ({
    ...(await inspect(tag)),
    shouldBeLatest: tag === REACT && !superseded,
  });
  api[method] = async (tag, latest = true) => {
    await write(tag, latest);
    if (tag === REACT) superseded = true;
  };
}

it('fails when a newer React release supersedes a created release', async () => {
  const { api, run } = registry();
  supersededAfter(api, 'create');
  expect(await run()).toMatchObject({
    created: [CORE],
    failed: [expect.stringContaining('no longer npm latest')],
  });
  expect(await run()).toMatchObject({
    failed: [expect.stringContaining('no longer npm latest')],
  });
});

it('fails when a newer React release supersedes a promoted release', async () => {
  const { api, releases, tags, run } = registry();
  releases.add(REACT);
  tags.set(REACT, SHA);
  supersededAfter(api, 'promote');
  expect(await run()).toMatchObject({
    failed: [expect.stringContaining('no longer npm latest')],
  });
});

it('creates a release without Latest when npm moves on before the write', async () => {
  const { api, run } = registry();
  const inspect = api.inspect;
  const create = vi.spyOn(api, 'create');
  let reads = 0;
  api.inspect = async (tag) => {
    const state = await inspect(tag);
    if (tag !== REACT) return state;
    reads += 1;
    return { ...state, shouldBeLatest: reads === 1 };
  };
  expect((await run()).failed).toEqual([]);
  expect(create).toHaveBeenCalledWith(REACT, false);
});

it('skips promotion when npm moves on before the write', async () => {
  const { api, releases, tags, run } = registry();
  releases.add(REACT);
  tags.set(REACT, SHA);
  const inspect = api.inspect;
  const promote = vi.spyOn(api, 'promote');
  let reads = 0;
  api.inspect = async (tag) => {
    const state = await inspect(tag);
    if (tag !== REACT) return state;
    reads += 1;
    return { ...state, shouldBeLatest: reads === 1 };
  };
  expect(await run()).toMatchObject({ skipped: [REACT], failed: [] });
  expect(promote).not.toHaveBeenCalled();
});

it('passes when npm and GitHub Latest advance together', async () => {
  const { api, run } = registry();
  const inspect = api.inspect;
  api.inspect = async (tag) => ({
    ...(await inspect(tag)),
    latest: tag === REACT,
    shouldBeLatest: tag === REACT,
  });
  expect((await run()).failed).toEqual([]);
});

it('recovers a partial npm publish on a fresh runner and skips completed releases', async () => {
  const { published, releases, run } = registry();
  published.delete(CORE);
  expect((await run()).failed).toHaveLength(1);
  expect([...releases]).toEqual([REACT]);
  published.set(CORE, { gitHead: SHA });
  expect(await run()).toMatchObject({
    created: [CORE],
    skipped: [REACT],
    failed: [],
  });
  expect((await run()).skipped).toEqual([CORE, REACT]);
});

it('blocks creation and promotion without matching npm commits', async () => {
  const { api, published, releases, tags, run } = registry();
  published.set(CORE, {});
  published.set(REACT, { gitHead: 'other' });
  releases.add(REACT);
  tags.set(REACT, SHA);

  expect((await run()).failed).toHaveLength(2);
  expect(releases.has(CORE)).toBe(false);
  expect((await api.inspect(REACT)).latest).toBe(false);
});

it('fails verification if npm stops reporting gitHead after creation', async () => {
  const { api, published, run } = registry();
  const create = api.create;
  api.create = async (tag, latest) => {
    await create(tag, latest);
    if (tag === CORE) published.set(CORE, {});
  };
  expect(await run()).toMatchObject({
    created: [REACT],
    failed: [expect.stringContaining('gitHead')],
  });
});

it('previews missing releases without writing and rejects conflicting remote tags', async () => {
  const { tags, releases, run } = registry();
  tags.set(CORE, 'wrong');
  expect(await run(true)).toMatchObject({
    planned: [REACT],
    failed: [expect.stringContaining(CORE)],
  });
  expect(releases.size).toBe(0);
  expect((await run()).failed).toHaveLength(1);
  expect(tags.get(CORE)).toBe('wrong');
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
    if (tag === CORE) throw new Error('GitHub unavailable');
    releases.add(tag);
    return Promise.resolve();
  };
  expect((await run()).failed).toHaveLength(2);
  expect(releases.has(REACT)).toBe(true);
});

it('repairs Latest on retry but never promotes a historical version', async () => {
  const { api, run } = registry();
  const inspect = api.inspect;
  api.inspect = async (tag) => ({
    ...(await inspect(tag)),
    shouldBeLatest: false,
  });
  expect((await run()).failed).toEqual([]);
  expect((await inspect(REACT)).latest).toBe(false);
  api.inspect = inspect;
  expect((await run()).failed).toEqual([]);
  expect((await inspect(REACT)).latest).toBe(true);
});
