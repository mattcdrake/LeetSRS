import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';
import pkg from './package.json';
import { NEETCODE_ORIGIN } from './shared/neetcode';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifestVersion: 3,
  hooks: {
    'zip:start': () => {
      if (!process.env.WXT_GITHUB_CLIENT_ID) throw new Error('Set WXT_GITHUB_CLIENT_ID in .env before zipping');
    },
  },
  webExt: {
    chromiumArgs:
      process.env.npm_lifecycle_event === 'dev:persistent' ? [`--user-data-dir=${resolve('.wxt/chrome-data')}`] : [],
  },
  manifest: ({ browser }) => ({
    ...(browser === 'firefox'
      ? {
          browser_specific_settings: {
            gecko: {
              id: 'leetsrs@leetsrs.com',
              strict_min_version: '140.0',
              data_collection_permissions: {
                required: ['none'],
                optional: ['authenticationInfo', 'websiteActivity', 'websiteContent', 'technicalAndInteraction'],
              },
            },
          },
        }
      : {
          // Public Web Store key gives development and release builds the same ID.
          key: 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAyCs8P74QaC4RDxsBnZrDN2kmRVXiheAZlA+iKE3jYZ0y//nkx8VCwLtWukFWnz7/EJpzjuRTBKdl2eSMYtKGgaN1aF04HSSDqbWAiK5mOxmVbFqoHjdbutYAq2jnfF8rf6wILqTUbeCPa+ws2Yh3tf/XkUhAGeT4LPR+bllhbSefxM+npQW7Ntzu6Es+aWiInV9M9nUvwrRsVT9oqCIcPBaQ6uQ0zJAJtzUdMDNLkOz+4LvbHumNPrWyphKu6q3HbAYSMsKzRNylt8iW4TSijquIvvB8Zzapwt2TSoKKbj75jYNmvBfsHrHzXYhDtlgnKlV9Y4nCMWqzK4lbypJ50QIDAQAB',
        }),
    action: {
      default_popup: 'popup.html',
    },
    name: '__MSG_extName__',
    description: '__MSG_extDescription__',
    default_locale: 'en',
    permissions: ['storage', 'alarms', 'activeTab', 'identity', 'scripting'],
    host_permissions: ['*://*.leetcode.com/*'],
    optional_host_permissions: [
      '*://*.leetcode.cn/*',
      NEETCODE_ORIGIN,
      'https://auth.leetsrs.com/*',
      'https://api.github.com/*',
      'https://gist.githubusercontent.com/*',
    ],
    web_accessible_resources: [{ resources: ['content-scripts/content.css'], matches: [NEETCODE_ORIGIN] }],
  }),
  vite: () => ({
    plugins: [tailwindcss()],
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
  }),
});
