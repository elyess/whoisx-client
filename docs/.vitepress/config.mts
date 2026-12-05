import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitepress';

const pkg = JSON.parse(
  readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../package.json'), 'utf8'),
) as { version: string };

export default defineConfig({
  title: 'whoisx-client',
  description: 'TypeScript WHOIS and RDAP client for Node.js',
  base: '/whoisx-client/',
  cleanUrls: true,
  lastUpdated: true,

  head: [['meta', { name: 'theme-color', content: '#3b82f6' }]],

  themeConfig: {
    siteTitle: 'whoisx-client',

    search: {
      provider: 'local',
    },

    nav: [
      { text: 'Guide', link: '/guide/getting-started', activeMatch: '/guide/' },
      { text: 'API', link: '/api/', activeMatch: '/api/' },
      { text: 'Internals', link: '/architecture/overview', activeMatch: '/architecture/' },
      {
        text: 'Ecosystem',
        items: [
          { text: 'WhoisX Overview', link: '/guide/ecosystem' },
          { text: 'whoisx (umbrella) ↗', link: 'https://github.com/elyess/whoisx' },
          { text: 'whoisx-parser ↗', link: 'https://github.com/elyess/whoisx-parser' },
        ],
      },
      {
        text: `v${pkg.version}`,
        items: [
          { text: 'Versions & Changelog', link: '/versions/' },
          { text: 'Data Sources & Licenses', link: '/architecture/data-pipeline#data-sources-and-licenses' },
          { text: 'npm ↗', link: 'https://www.npmjs.com/package/whoisx-client' },
          { text: 'Releases ↗', link: 'https://github.com/elyess/whoisx-client/releases' },
        ],
      },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [
            { text: 'Getting Started', link: '/guide/getting-started' },
            { text: 'Options', link: '/guide/options' },
            { text: 'Error Handling', link: '/guide/error-handling' },
            { text: 'Examples', link: '/guide/examples' },
            { text: 'WhoisX & whoisx-parser', link: '/guide/ecosystem' },
          ],
        },
      ],
      '/api/': [
        {
          text: 'API Reference',
          items: [
            { text: 'Lookups', link: '/api/' },
            { text: 'Query, IDN & Resolution', link: '/api/query' },
            { text: 'Transports & Formatters', link: '/api/transports' },
            { text: 'Encoding, Retry, Timeout & Errors', link: '/api/utilities' },
            { text: 'Types', link: '/api/types' },
          ],
        },
      ],
      '/architecture/': [
        {
          text: 'Internals',
          items: [
            { text: 'Overview', link: '/architecture/overview' },
            { text: 'WHOIS & RDAP Protocols', link: '/architecture/protocols' },
            { text: 'Encoding & IDN', link: '/architecture/encoding-and-idn' },
            { text: 'TLD/RIR Data & Licenses', link: '/architecture/data-pipeline' },
          ],
        },
      ],
      '/versions/': [
        {
          text: 'Releases',
          items: [{ text: 'Versions & Changelog', link: '/versions/' }],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/elyess/whoisx-client' },
      { icon: 'npm', link: 'https://www.npmjs.com/package/whoisx-client' },
    ],

    editLink: {
      pattern: 'https://github.com/elyess/whoisx-client/edit/main/docs/:path',
      text: 'Edit on GitHub',
    },

    footer: {
      message:
        'MIT License (<a href="https://github.com/elyess/whoisx-client/blob/main/LICENSE">LICENSE</a>). Upstream data credits in <a href="/whoisx-client/architecture/data-pipeline#data-sources-and-licenses">Data Sources & Licenses</a>.',
      copyright: 'Copyright © 2025-2026 Elyess Zouaghi',
    },
  },
});
