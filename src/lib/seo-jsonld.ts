import type { LandingPage } from '../content/schema';

function toIsoDuration(raw?: string): string | undefined {
  if (!raw) return undefined;
  const parts = raw.trim().split(':').map((n) => Number.parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n))) return undefined;
  if (parts.length === 2) {
    const [mins, secs] = parts;
    return `PT${mins > 0 ? `${mins}M` : ''}${secs}S`;
  }
  return undefined;
}

export function buildLandingJsonLd(
  page: LandingPage,
  canonicalUrl: string,
  siteOrigin: URL,
  shareImageUrl?: string
): string {
  const homeUrl = new URL('/', siteOrigin).toString();
  const capabilitiesUrl = new URL('/capabilities', siteOrigin).toString();
  const organizationId = new URL('/#organization', siteOrigin).toString();

  const graph: Array<Record<string, unknown>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': organizationId,
      name: 'Dhee Studio',
      alternateName: ['Dhee Studio B2B Video', 'dhee.studio'],
      url: homeUrl,
      email: 'Gayathri@Dhee.Studio',
      description:
        'Managed, brand-safe AI-assisted B2B video production studio with Human Creative QA for industrial machinery, robotics, medical devices, pharma, and semiconductor hardware teams.',
      sameAs: [
        'https://www.youtube.com/@dhee_ai',
        'https://x.com/dheeai_studio',
        'https://www.instagram.com/dheeai_studio',
        'https://github.com/dheeai',
      ],
      knowsAbout: [
        'EU Machinery Regulation (EU) 2023/1230 visual documentation',
        'Demo-before-hardware robotics concept films',
        'MLR-ready pharmaceutical Mechanism of Action films',
        'Medical device IFU clinician walkthrough videos',
        'Semiconductor cleanroom equipment explainers',
      ],
    },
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

  if (page.video?.videoUrl) {
    const contentUrl = page.video.videoUrl.startsWith('http')
      ? page.video.videoUrl
      : new URL(`/industries/${page.video.videoUrl.replace(/^\//, '')}`, siteOrigin).toString();
    const duration = toIsoDuration(page.video.duration);
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: page.video.title,
      description: page.video.description,
      thumbnailUrl: shareImageUrl ?? new URL('/images/industrial-machine-hero.jpg', siteOrigin).toString(),
      contentUrl,
      uploadDate: '2026-12-01',
      ...(duration ? { duration } : {}),
      ...(page.video.transcript?.length ? { transcript: page.video.transcript.join(' ') } : {}),
      publisher: { '@id': organizationId },
    });
  }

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
