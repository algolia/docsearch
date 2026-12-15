import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';

import { retry } from '@octokit/plugin-retry';
import { Octokit } from '@octokit/rest';

import { log } from './log';
import { reconcile } from './reconcile';
import { readPublication, resolveTag } from './releaseReads';

const REPO = { owner: 'algolia', repo: 'docsearch' };
const REACT = '@docsearch/react';
const REACT_MANIFEST = 'packages/docsearch-react/package.json';

function git(...args: string[]) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function manifest(
  sha: string,
  path: string
): { name: string; version: string } {
  return JSON.parse(git('show', `${sha}:${path}`));
}

function releasePackages(sha: string, version: string) {
  const config: { fixed: string[][] } = JSON.parse(
    git('show', `${sha}:.changeset/config.json`)
  );
  const group = config.fixed.find((names) => names.includes(REACT));
  if (!group) throw new Error('Missing React fixed group');

  const paths = git('ls-tree', '-r', '--name-only', sha, 'packages', 'adapters')
    .split('\n')
    .filter((path) => /^[^/]+\/[^/]+\/package\.json$/.test(path));
  const packages = new Map<string, string>();
  for (const path of paths) {
    const pkg = manifest(sha, path);
    if (!group.includes(pkg.name)) continue;
    if (pkg.version !== version) {
      throw new Error(`${pkg.name} is at ${pkg.version}, expected ${version}`);
    }
    packages.set(`${pkg.name}@${version}`, dirname(path));
  }
  if (packages.size !== group.length) {
    throw new Error(
      `Expected ${group.length} packages, found ${packages.size}`
    );
  }
  return packages;
}

function changelog(sha: string, path: string, version: string) {
  const lines = git('show', `${sha}:${path}/CHANGELOG.md`).split('\n');
  let start = -1;
  let fence = '';
  for (const [index, line] of lines.entries()) {
    if (fence) {
      if (line.startsWith(fence)) fence = '';
      continue;
    }
    fence = line.match(/^`{3,}/)?.[0] ?? '';
    if (!line.startsWith('## ')) continue;
    if (start !== -1) return lines.slice(start, index).join('\n').trim();
    if (line.trim() === `## ${version}`) start = index + 1;
  }
  if (start === -1) throw new Error(`Missing changelog for ${version}`);
  return lines.slice(start).join('\n').trim();
}

async function optional<T>(request: Promise<{ data: T }>) {
  try {
    return (await request).data;
  } catch (error) {
    if (error instanceof Error && 'status' in error && error.status === 404) {
      return undefined;
    }
    throw error;
  }
}

async function run() {
  const { values } = parseArgs({
    options: {
      'dry-run': { type: 'boolean', short: 'd', default: false },
      version: { type: 'string', short: 'v' },
      commit: { type: 'string' },
    },
  });
  const dryRun = values['dry-run'];
  const sha = git(
    'rev-parse',
    '--verify',
    '--end-of-options',
    `${values.commit ?? 'HEAD'}^{commit}`
  );
  const version = values.version ?? manifest(sha, REACT_MANIFEST).version;
  if (manifest(`${sha}^1`, REACT_MANIFEST).version === version) {
    if (values.version || values.commit) {
      throw new Error(`Expected the commit that bumped React to ${version}`);
    }
    log.info('No shared version bump; skipping GitHub releases');
    return;
  }
  const packages = releasePackages(sha, version);
  const auth = process.env.GITHUB_TOKEN;
  if (!dryRun && !auth?.trim()) throw new Error('A GITHUB_TOKEN is required');
  const GitHub = Octokit.plugin(retry);
  const { repos, git: refs } = new GitHub({
    auth,
    log: { ...console, debug() {}, info() {}, error() {} },
  }).rest;
  const prerelease = version.includes('-');
  log.info(`${dryRun ? 'Dry run: ' : ''}${packages.size} packages at ${sha}`);

  const result = await reconcile([...packages.keys()], sha, dryRun, {
    async inspect(tag) {
      const name = tag.slice(0, tag.lastIndexOf('@'));
      const { published, shouldBeLatest } = await readPublication(
        name,
        version
      );
      const [ref, release, latest] = await Promise.all([
        optional(refs.getRef({ ...REPO, ref: `tags/${tag}` })),
        optional(repos.getReleaseByTag({ ...REPO, tag })),
        name === REACT && !prerelease
          ? optional(repos.getLatestRelease(REPO))
          : undefined,
      ]);
      if (release && (release.draft || release.prerelease !== prerelease)) {
        throw new Error('Unexpected draft or prerelease status');
      }
      if (!release) changelog(sha, packages.get(tag)!, version);
      return {
        published,
        released: Boolean(release),
        target: await resolveTag(ref?.object, async (tag_sha) => {
          const { data } = await refs.getTag({ ...REPO, tag_sha });
          return data.object;
        }),
        latest: latest?.tag_name === tag,
        shouldBeLatest,
      };
    },
    async create(tag, latest) {
      await repos.createRelease({
        ...REPO,
        request: { retries: 0 },
        name: tag,
        tag_name: tag,
        target_commitish: sha,
        body: changelog(sha, packages.get(tag)!, version),
        prerelease,
        make_latest: latest ? 'true' : 'false',
      });
    },
    async promote(tag) {
      const { data } = await repos.getReleaseByTag({ ...REPO, tag });
      await repos.updateRelease({
        ...REPO,
        request: { retries: 0 },
        release_id: data.id,
        make_latest: 'true',
      });
    },
  });
  for (const [status, entries] of Object.entries(result)) {
    if (!entries.length) continue;
    log.section(`${status} (${entries.length})`);
    for (const entry of entries) log.log(entry);
  }
  if (result.failed.length) process.exitCode = 1;
}

run().catch((error) => {
  log.error(String(error));
  process.exitCode = 1;
});
