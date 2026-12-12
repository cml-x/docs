import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import type {LoadContext, Plugin} from '@docusaurus/types';

// Writes /llms.txt at build time: the documentation pages in the order of the sidebar, one
// section per top-level category, each page with its description.

interface Doc { id: string; title: string; description?: string; permalink: string; unlisted?: boolean; draft?: boolean; }
interface Item { type: string; id?: string; label?: string; href?: string; items?: Item[]; link?: { type: string; id?: string; permalink?: string; title?: string; description?: string }; }
interface Version { docs: Doc[]; sidebars: Record<string, Item[]>; }

export default function llmsTxt(context: LoadContext): Plugin {
  let version: Version | undefined;
  const site = context.siteConfig.url.replace(/\/$/, '');

  return {
    name: 'llms-txt',

    async allContentLoaded({allContent}) {
      const docs = allContent['docusaurus-plugin-content-docs']?.default as { loadedVersions?: Version[] } | undefined;
      version = docs?.loadedVersions?.[0];
    },

    async postBuild({outDir}) {
      if (!version) {
        console.warn('[llms-txt] no docs content, /llms.txt not written');
        return;
      }
      const byId = new Map(version.docs.filter((doc) => !doc.unlisted && !doc.draft).map((doc) => [doc.id, doc]));
      const line = (title: string, permalink: string, description?: string) =>
        `- [${title}](${site}${permalink})${description ? `: ${description.replace(/\s+/g, ' ').trim()}` : ''}`;

      const linesOf = (items: Item[]): string[] => items.flatMap((item) => {
        if ((item.type === 'doc' || item.type === 'ref') && item.id && byId.has(item.id)) {
          const doc = byId.get(item.id)!;
          return [line(doc.title, doc.permalink, doc.description)];
        }
        if (item.type === 'category') {
          const link = item.link;
          const own = link?.type === 'doc' && link.id && byId.has(link.id)
            ? [line(byId.get(link.id)!.title, byId.get(link.id)!.permalink, byId.get(link.id)!.description)]
            : link?.type === 'generated-index' && link.permalink
              ? [line(link.title ?? item.label ?? '', link.permalink, link.description)]
              : [];
          return [...own, ...linesOf(item.items ?? [])];
        }
        return [];
      });

      const sections: string[] = [];
      const loose: Item[] = [];
      for (const item of Object.values(version.sidebars).flat()) {
        if (item.type === 'category') {
          const lines = linesOf([item]);
          if (lines.length) sections.push(`## ${item.label}`, '', ...lines, '');
        } else {
          loose.push(item);
        }
      }

      const text = [
        `# ${context.siteConfig.title}`,
        '',
        `> ${context.siteConfig.tagline}. RMIA Platform deploys, governs and observes standard Apache Camel integrations, Kafka-compatible messaging and APIs, on clusters it operates or on the customer's own Kubernetes clusters.`,
        '',
        ...linesOf(loose),
        '',
        ...sections,
        '## Optional',
        '',
        '- [RMIA Platform website](https://www.rmia.io/llms.txt): products, solutions and platform pages.',
        '- [RMIA, the Reference Model for Integration Architecture](https://model.rmia.io/llms.txt): the model the platform implements.',
        '- [Blog](https://blog.rmia.io/): articles on integration architecture, Kafka and Apache Camel.',
        '',
      ].join('\n');
      await writeFile(join(outDir, 'llms.txt'), text, 'utf8');
    },
  };
}
