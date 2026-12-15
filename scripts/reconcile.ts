import { setTimeout as delay } from 'node:timers/promises';

interface ReleaseState {
  published?: { gitHead?: string };
  released: boolean;
  target?: string;
  latest: boolean;
  shouldBeLatest: boolean;
}

interface ReleaseApi {
  inspect(tag: string): Promise<ReleaseState>;
  create(tag: string, latest: boolean): Promise<void>;
  promote(tag: string): Promise<void>;
}

function verifyPublication({ published }: ReleaseState, sha: string) {
  if (!published) throw new Error('Version missing from npm');
  if (published.gitHead !== sha) {
    throw new Error(
      `npm gitHead is ${published.gitHead || 'missing'}, expected ${sha}`
    );
  }
}

function staleLatest(tag: string) {
  return new Error(
    `${tag} is GitHub Latest but no longer npm latest; reconcile the current npm latest version`
  );
}

export async function reconcile(
  tags: string[],
  sha: string,
  dryRun: boolean,
  api: ReleaseApi
) {
  const created: string[] = [];
  const promoted: string[] = [];
  const planned: string[] = [];
  const skipped: string[] = [];
  const failed: string[] = [];

  for (const tag of tags) {
    try {
      const state = await api.inspect(tag);
      verifyPublication(state, sha);
      if (state.target && state.target !== sha) {
        throw new Error(
          `Remote tag points to ${state.target}, expected ${sha}`
        );
      }
      if (state.released && !state.target) {
        throw new Error('Existing release has no remote tag');
      }
      if (state.latest && !state.shouldBeLatest) throw staleLatest(tag);
      if (state.released && (!state.shouldBeLatest || state.latest)) {
        skipped.push(tag);
        continue;
      }
      if (dryRun) {
        planned.push(state.released ? `${tag} (mark Latest)` : tag);
        continue;
      }
      const current = await api.inspect(tag);
      verifyPublication(current, sha);
      if (current.latest && !current.shouldBeLatest) throw staleLatest(tag);
      if (state.released) {
        if (!current.shouldBeLatest) {
          skipped.push(tag);
          continue;
        }
        await api.promote(tag);
      } else {
        await api.create(tag, current.shouldBeLatest);
      }
      let verified = await api.inspect(tag);
      verifyPublication(verified, sha);
      for (const wait of [250, 750, 1500]) {
        if (verified.target && verified.target !== sha) break;
        if (
          verified.released &&
          verified.target &&
          verified.latest === verified.shouldBeLatest
        )
          break;
        await delay(wait);
        verified = await api.inspect(tag);
        verifyPublication(verified, sha);
      }
      if (!verified.released || verified.target !== sha) {
        throw new Error('Release or tag verification failed');
      }
      if (verified.latest && !verified.shouldBeLatest) throw staleLatest(tag);
      if (verified.shouldBeLatest && !verified.latest) {
        throw new Error('React release is not Latest; rerun to repair');
      }
      (state.released ? promoted : created).push(tag);
    } catch (error) {
      failed.push(`${tag}: ${error instanceof Error ? error.message : error}`);
    }
  }
  return { created, promoted, planned, skipped, failed };
}
