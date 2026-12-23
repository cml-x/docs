import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const siteUrl = (value: string | undefined, fallback: string) => (value ?? fallback).replace(/\/$/, '');

const sites = {
  www: siteUrl(process.env.PUBLIC_WWW_URL, 'https://www.rmia.io'),
  blog: siteUrl(process.env.PUBLIC_BLOG_URL, 'https://blog.rmia.io'),
  legal: siteUrl(process.env.PUBLIC_LEGAL_URL, 'https://legal.rmia.io'),
  model: siteUrl(process.env.PUBLIC_MODEL_URL, 'https://model.rmia.io'),
  app: siteUrl(process.env.PUBLIC_APP_URL, 'https://platform.rmia.io'),
};

const codeTheme = {
  ...prismThemes.vsDark,
  plain: {color: '#f4f4f4', backgroundColor: '#161616'},
};

const config: Config = {
  title: 'RMIA Platform Docs',
  tagline: 'Documentation for RMIA Platform, the integration platform',
  favicon: 'favicon.svg',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: 'https://docs.rmia.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  baseUrl: '/',
  // The host serves every page as a folder: /page redirects to /page/.
  trailingSlash: true,

  // Repo the site is generated from — used for "edit this page" links and,
  // if we ever switch off Vercel, GitHub Pages deployment.
  organizationName: 'cml-x', // GitHub org (see apps/*, ghcr.io/cml-x/*)
  projectName: 'docs',

  onBrokenLinks: 'throw',

  headTags: [
    {tagName: 'link', attributes: {rel: 'icon', href: '/favicon.ico', sizes: '48x48'}},
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icon-192.png'}},
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', href: '/apple-touch-icon.png'}},
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'RMIA Platform Docs',
        alternateName: 'RMIA Docs',
        url: 'https://docs.rmia.io/',
        inLanguage: 'en',
        publisher: {
          '@type': 'Organization',
          '@id': 'https://www.rmia.io/#organization',
          name: 'RMIA Platform',
          legalName: 'Camel eXchange LLC',
          url: 'https://www.rmia.io/',
          logo: 'https://www.rmia.io/icon-512.png',
        },
      }),
    },
  ],

  customFields: {
    sites,
  },

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // Docs live at the site root (/) instead of /docs, so the sidebar is
          // visible on the homepage — same structure as docs.appcircle.io.
          routeBasePath: '/',
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl: 'https://github.com/cml-x/docs/tree/main/',
        },
        blog: false,
        sitemap: {
          changefreq: null,
          priority: null,
          ignorePatterns: ['/search/**'],
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  // /llms.txt, the table of contents for AI agents, written at build time.
  plugins: ['./src/plugins/llms-txt.ts'],

  // Client-side search index — no external service (Algolia) needed.
  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['en'],
        indexDocs: true,
        indexBlog: true,
        indexPages: false,
        docsRouteBasePath: '/',
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Docs',
      logo: {
        alt: '',
        src: 'img/logo.svg',
        srcDark: 'img/logo-dark.svg',
        width: 90,
        height: 32,
      },
      items: [
        {href: sites.app, label: 'Open the console', position: 'right', className: 'navbar-cta', target: '_self'},
      ],
    },
    prism: {
      theme: codeTheme,
      darkTheme: codeTheme,
      additionalLanguages: ['bash', 'properties', 'java', 'http', 'log'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
