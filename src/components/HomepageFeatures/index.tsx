import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type FeatureItem = {
  title: string;
  description: string;
  href: string;
  img: string;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Integration Projects',
    description: 'Git-backed integration projects, releases, team access.',
    href: '/projects',
    img: '/img/sections/projects.svg',
  },
  {
    title: 'RMIA Schema Registry',
    description: 'Contracts of APIs and messages, their versions, compatibility rules.',
    href: '/projects/schemas',
    img: '/img/sections/schemas.svg',
  },
  {
    title: 'Integration Runtime',
    description: 'Integrations, integration groups, storage.',
    href: '/runtime',
    img: '/img/sections/runtime.svg',
  },
  {
    title: 'Environments & Targets',
    description: 'Kubernetes clusters, namespaces, deployment targets.',
    href: '/infra',
    img: '/img/sections/infra.svg',
  },
  {
    title: 'Observability',
    description: 'Dashboards, logs, metrics, distributed traces.',
    href: '/monitoring',
    img: '/img/sections/monitoring.svg',
  },
  {
    title: 'API Delivery',
    description: 'API gateways, running API instances, custom domains.',
    href: '/api-manager',
    img: '/img/sections/api-manager.svg',
  },
  {
    title: 'Authentication',
    description: 'Tokens for the applications that call your APIs.',
    href: '/auth',
    img: '/img/sections/auth.svg',
  },
  {
    title: 'Access Control',
    description: 'Users, authorizations, connected apps, identity providers, MFA.',
    href: '/access',
    img: '/img/sections/access.svg',
  },
  {
    title: 'Secret Manager',
    description: 'Secrets, property files, certificates, and their distribution to environments.',
    href: '/config-sources',
    img: '/img/sections/config-sources.svg',
  },
  {
    title: 'Component Library',
    description: 'Reusable Kamelets, schemas, connector definitions, templates.',
    href: '/library',
    img: '/img/sections/assets.svg',
  },
];

function Feature({title, description, href, img}: FeatureItem) {
  return (
    <div className="col col--4">
      <Link to={href} className={styles.card}>
        <div className={styles.cardImageFrame}>
          <img src={img} alt="" className={styles.cardImage} />
        </div>
        <Heading as="h3" className={styles.cardTitle}>
          {title}
        </Heading>
        <p className={styles.cardDescription}>{description}</p>
        <span className={styles.cardLink}>Learn more →</span>
      </Link>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.section}>
      <Heading as="h2" className={styles.sectionTitle}>
        Explore the Platform
      </Heading>
      <div className={`row ${styles.grid}`}>
        {FeatureList.map((item) => (
          <Feature key={item.href} {...item} />
        ))}
      </div>
    </section>
  );
}
