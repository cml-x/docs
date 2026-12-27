export interface FooterLink {
  label: string;
  href: string;
  internal?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterSites {
  www: string;
  blog: string;
  legal: string;
  model: string;
  app: string;
}

export const FOOTER_TAGLINE = 'RMIA Platform. The open control plane for integration.';

export const FOOTER_NOTICE =
  'Built on Apache Camel. Apache Camel is a trademark of the Apache Software Foundation. Other marks belong to their owners.';

export function footerColumns({www, model, app}: FooterSites): FooterColumn[] {
  const site = (path: string): string => `${www}${path}`;
  return [
    {
      title: 'Documentation',
      links: [
        {label: 'Tutorials', href: '/tutorials', internal: true},
        {label: 'How-to guides', href: '/guides', internal: true},
        {label: 'Concepts', href: '/concepts', internal: true},
        {label: 'Reference', href: '/reference', internal: true},
        {label: 'Event Streams', href: '/messaging', internal: true},
        {label: 'Agent Router', href: '/agent-router', internal: true},
        {label: 'Migration from MuleSoft', href: '/migration', internal: true},
      ],
    },
    {
      title: 'RMIA Platform',
      links: [
        {label: 'Platform', href: site('/platform')},
        {label: 'RMIA reference model', href: model},
        {label: 'Open the console', href: app},
      ],
    },
    {
      title: 'Company',
      links: [
        {label: 'About', href: site('/about')},
        {label: 'Careers', href: site('/careers')},
        {label: 'Partners', href: site('/partners')},
        {label: 'Contact', href: site('/contact')},
      ],
    },
  ];
}

export function footerLegalLinks({legal}: FooterSites): FooterLink[] {
  return [
    {label: 'Privacy', href: `${legal}/privacy-policy`},
    {label: 'Terms', href: `${legal}/terms-of-service`},
    {label: 'Legal', href: `${legal}/legal-notice`},
  ];
}
