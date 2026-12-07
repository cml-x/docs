# Website

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

## Installation

```bash
npm install
```

**Note**: feel free to use the package manager of your choice.

## Local Development

```bash
npm run start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true npm run deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> npm run deploy
```

If you are using GitHub Pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.

## Search engines and AI agents

The build writes three files for crawlers and agents:

| File | Source |
| :-- | :-- |
| `/sitemap.xml` | The `sitemap` option of the classic preset, in `docusaurus.config.ts`; `/search/` is left out |
| `/robots.txt` | `static/robots.txt` |
| `/llms.txt` | The plugin `src/plugins/llms-txt.ts`, declared under `plugins` in `docusaurus.config.ts` |

`/llms.txt` lists every page in the order of the sidebar, with one section per top-level
category and the description of each page (its `description` front matter, or its first
paragraph). It follows the sidebar and the pages on its own: a new page appears there once it
is in `sidebars.ts`. Unlisted and draft pages are left out.
