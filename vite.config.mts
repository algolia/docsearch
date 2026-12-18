import { defineConfig } from 'vitest/config';

const DOCUSAURUS_VIRTUAL_MODULES = new Set([
  '@docusaurus/ExecutionEnvironment',
  '@docusaurus/Head',
  '@docusaurus/Link',
  '@docusaurus/Translate',
  '@docusaurus/router',
  '@docusaurus/theme-common',
  '@docusaurus/theme-common/internal',
  '@docusaurus/useBaseUrl',
  '@docusaurus/useDocusaurusContext',
  '@docusaurus/useGlobalData',
  '@docusaurus/useIsBrowser',
  '@theme/SearchTranslations',
]);

export default defineConfig({
  plugins: [
    {
      name: 'docusaurus-virtual-modules',
      resolveId(id) {
        if (DOCUSAURUS_VIRTUAL_MODULES.has(id)) {
          return `\0${id}`;
        }
        return undefined;
      },
      load(id) {
        if (
          id.startsWith('\0') &&
          DOCUSAURUS_VIRTUAL_MODULES.has(id.slice(1))
        ) {
          return 'export default {};';
        }
        return undefined;
      },
    },
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./scripts/setupTests.ts'],
    include: [
      'adapters/**/src/**/*.test.ts',
      'packages/**/src/**/*.test.ts',
      'packages/**/src/**/*.test.tsx',
      'tests/**/*.test.ts',
    ],
  },
});
