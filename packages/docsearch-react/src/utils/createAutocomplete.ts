import * as autocompleteCore from '@algolia/autocomplete-core';

// autocomplete-core's `main` is UMD, so Node and Vite SSR load it as CommonJS and only expose a `default` export.
export const createAutocomplete: typeof autocompleteCore.createAutocomplete =
  autocompleteCore.createAutocomplete ??
  (Reflect.get(autocompleteCore, 'default') as typeof autocompleteCore)
    .createAutocomplete;
