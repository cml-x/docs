import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type QuickStartItem = {
  title: string;
  description: string;
  href: string;
};

const QuickStartList: QuickStartItem[] = [
  {
    title: 'Deploy your first integration',
    description: 'New to RMIA Platform? Start with an integration typed in the console.',
    href: '/runtime/getting-start',
  },
  {
    title: 'Connect a repository',
    description: 'Bring your integration projects into the platform from Git.',
    href: '/projects/getting-start',
  },
  {
    title: 'Secure your APIs',
    description: 'Create your first API gateway and start routing traffic.',
    href: '/api-manager/getting-start',
  },
  {
    title: 'Watch it run',
    description: 'Explore dashboards, logs, metrics and traces for your services.',
    href: '/monitoring/getting-start',
  },
  {
    title: 'Run Kafka clusters',
    description: 'RMIA Event Streams: diskless clusters, their users and their topics.',
    href: '/messaging',
  },
  {
    title: 'Put AI models behind one address',
    description: 'RMIA Agent Router: providers, models and MCP servers behind a gateway.',
    href: '/agent-router',
  },
  {
    title: 'Migrate from MuleSoft',
    description: 'Move Mule flows to Camel integrations and translate API-led layers.',
    href: '/migration',
  },
  {
    title: 'Connect an AI agent',
    description: 'Give Claude, ChatGPT or Cursor the MCP server of the platform.',
    href: '/infra/agent-tasks',
  },
  {
    title: 'Work from VS Code',
    description: 'Read and deploy integrations from the agent of your editor.',
    href: '/infra/agent-tasks/connect-visual-studio-code-to-the-hosted-mcp-server',
  },
];

function QuickStartCard({title, description, href}: QuickStartItem) {
  return (
    <div className="col col--3">
      <Link to={href} className={styles.card}>
        <Heading as="h3" className={styles.cardTitle}>
          {title}
        </Heading>
        <p className={styles.cardDescription}>{description}</p>
      </Link>
    </div>
  );
}

export default function QuickStart(): ReactNode {
  return (
    <section className={styles.section}>
      <Heading as="h2" className={styles.sectionTitle}>
        Quick Start
      </Heading>
      <div className={`row ${styles.grid}`}>
        {QuickStartList.map((item) => (
          <QuickStartCard key={item.href} {...item} />
        ))}
      </div>
    </section>
  );
}
