import type { LandingPage } from '../content/schema';

export function buildLandingJsonLd(
  page: LandingPage,
  canonicalUrl: string,
  siteOrigin: URL
): string {
  const homeUrl = new URL('/', siteOrigin).toString();
  const capabilitiesUrl = new URL('/capabilities', siteOrigin).toString();
  const organizationId = new URL('/#organization', siteOrigin).toString();

  const graph: Array<Record<string, unknown>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: page.seo.title,
      description: page.seo.description,
      url: canonicalUrl,
      provider: { '@id': organizationId },
      serviceType: `${page.segment} Video Production`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: homeUrl },
        { '@type': 'ListItem', position: 2, name: 'Capabilities', item: capabilitiesUrl },
        { '@type': 'ListItem', position: 3, name: page.segment, item: canonicalUrl },
      ],
    },
  ];

  if (page.faqs?.length) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return JSON.stringify(graph).replace(/</g, '\\u003c');
}
