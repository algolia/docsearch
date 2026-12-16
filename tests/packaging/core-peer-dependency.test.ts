import { describe, expect, it } from 'vitest';

import changesetConfig from '../../.changeset/config.json';
import corePackage from '../../packages/docsearch-core/package.json';
import modalPackage from '../../packages/docsearch-modal/package.json';
import sidepanelPackage from '../../packages/docsearch-sidepanel/package.json';

interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
}

function parseVersion(version: string): number[] {
  return version.split('.').map(Number);
}

function satisfiesCaretRange(
  version: string,
  range: string | undefined
): boolean {
  if (!range?.startsWith('^')) {
    return false;
  }

  const [major, minor, patch] = parseVersion(version);
  const [floorMajor, floorMinor, floorPatch] = parseVersion(range.slice(1));

  if (major !== floorMajor) {
    return false;
  }

  return minor > floorMinor || (minor === floorMinor && patch >= floorPatch);
}

describe.each([
  ['@docsearch/modal', modalPackage as PackageJson],
  ['@docsearch/sidepanel', sidepanelPackage as PackageJson],
])('%s', (_name, pkg) => {
  it('does not install its own copy of @docsearch/core', () => {
    expect(pkg.dependencies).not.toHaveProperty('@docsearch/core');
  });

  it('requires a @docsearch/core peer range that includes the current core version', () => {
    expect(
      satisfiesCaretRange(
        corePackage.version,
        pkg.peerDependencies?.['@docsearch/core']
      )
    ).toBe(true);
    expect(pkg.peerDependenciesMeta?.['@docsearch/core']?.optional).not.toBe(
      true
    );
  });

  it('links the workspace @docsearch/core for development', () => {
    expect(pkg.devDependencies?.['@docsearch/core']).toBe(corePackage.version);
  });
});

describe('changesets config', () => {
  it('only bumps peer dependents to a major when the peer leaves their range', () => {
    expect(
      changesetConfig.___experimentalUnsafeOptions_WILL_CHANGE_IN_PATCH
        .onlyUpdatePeerDependentsWhenOutOfRange
    ).toBe(true);
  });
});
