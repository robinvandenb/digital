// Structured data (schema.org JSON-LD) for search engines and AI assistants.
import { site, faqs, steps } from './content';

const ORG_ID = `${site.url}/#organization`;
const WEBSITE_ID = `${site.url}/#website`;
const SERVICE_ID = `${site.url}/#service`;

export const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: site.name,
  url: site.url,
  logo: { '@type': 'ImageObject', url: `${site.url}/icon-512.png`, width: 512, height: 512 },
  image: `${site.url}/og.png`,
  description: site.summary,
  address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: site.country },
  areaServed: { '@type': 'AdministrativeArea', name: site.region },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    url: `${site.url}/contact`,
    availableLanguage: ['nl'],
  },
};

export const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: site.url,
  name: site.name,
  description: site.summary,
  inLanguage: site.locale,
  publisher: { '@id': ORG_ID },
};

export const service = {
  '@type': 'Service',
  '@id': SERVICE_ID,
  name: `${site.name}: bedrijfsinformatie digitaliseren voor KMO’s`,
  serviceType: 'Digitaliseren en ordenen van bedrijfsdocumenten en bedrijfskennis',
  description: site.summary,
  provider: { '@id': ORG_ID },
  areaServed: { '@type': 'AdministrativeArea', name: site.region },
  audience: { '@type': 'BusinessAudience', audienceType: 'Kleine en middelgrote ondernemingen (KMO’s)' },
  availableLanguage: 'nl',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'EUR',
    description: 'Gratis voor de bedrijven in de pilot, die begin 2027 start. Daarna een eenvoudig maandbedrag.',
  },
};

export const howTo = {
  '@type': 'HowTo',
  name: `Zo werkt ${site.name}`,
  inLanguage: site.locale,
  step: steps.map((step, i) => ({
    '@type': 'HowToStep',
    position: i + 1,
    name: step.title,
    text: step.text,
  })),
};

export const faqPage = {
  '@type': 'FAQPage',
  inLanguage: site.locale,
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
};

/** A WebPage node for any page; `type` can be e.g. 'ContactPage' or 'AboutPage'. */
export function webPage({
  url,
  title,
  description,
  type = 'WebPage',
  breadcrumb,
}: {
  url: string;
  title: string;
  description: string;
  type?: string;
  breadcrumb?: string;
}) {
  const nodes: Record<string, unknown>[] = [
    {
      '@type': type,
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: site.locale,
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': ORG_ID },
      primaryImageOfPage: `${site.url}/og.png`,
    },
  ];
  if (breadcrumb) {
    nodes.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: site.name, item: `${site.url}/` },
        { '@type': 'ListItem', position: 2, name: breadcrumb, item: url },
      ],
    });
  }
  return nodes;
}

export function graph(...nodes: (Record<string, unknown> | Record<string, unknown>[])[]) {
  return { '@context': 'https://schema.org', '@graph': nodes.flat() };
}

export function breadcrumbs(items: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: site.name, url: `${site.url}/` }, ...items].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function article({
  url,
  headline,
  description,
  published,
  updated,
}: {
  url: string;
  headline: string;
  description: string;
  published: Date;
  updated: Date;
}) {
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline,
    description,
    url,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    inLanguage: site.locale,
    datePublished: published.toISOString().slice(0, 10),
    dateModified: updated.toISOString().slice(0, 10),
    author: { '@id': `${site.url}/#organization` },
    publisher: { '@id': `${site.url}/#organization` },
    image: `${site.url}/og.png`,
    about: { '@id': `${site.url}/#service` },
  };
}

export function faqList(faq: { question: string; answer: string }[]) {
  return {
    '@type': 'FAQPage',
    inLanguage: site.locale,
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
