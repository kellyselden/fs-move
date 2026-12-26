import {
  defineConfig,
} from 'eslint/config';

import config from '@kellyselden/eslint-config';

export default defineConfig([
  config,

  {
    rules: {
      'mocha/no-hooks-for-single-case': 'off',
      'mocha/no-setup-in-describe': 'off',
      'mocha/no-nested-tests': 'off',
    },
  },
]);
