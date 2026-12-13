import { FOUNDERS } from './company.js'

export const origin = 'https://www.axeomlabs.in'
export const pages = {
  '/': [
    'AxeomLabs | Space Robotics & Autonomous Systems',
    'AxeomLabs develops robots for inspection, material handling and construction in hazardous environments on Earth, with a long-term goal of lunar and Martian outposts.',
  ],
  '/robotics': [
    'Remote Inspection & Material Handling Robots | AxeomLabs',
    'Explore how AxeomLabs is developing robots to inspect infrastructure, carry equipment and move materials while operators stay at a safe distance.',
    'Robotics',
  ],
  '/research': [
    'Space Robotics Research & Development | AxeomLabs',
    'Explore our research into robotic autonomy, remote operations and construction for extreme environments on Earth, the Moon and Mars.',
    'Research',
  ],
  '/systems': [
    'Autonomous Robotics & Control Systems | AxeomLabs',
    'See how AxeomLabs combines sensors, embedded computers and control systems for precision work and autonomous construction in remote environments.',
    'Systems',
  ],
  '/founders': [
    'AxeomLabs Founders | Harinandan J V & Abhishek A S',
    'Harinandan J V, CEO, and Abhishek A S, CTO, co-founded AxeomLabs to develop robots for hazardous work on Earth and future space missions.',
    'Founders',
    'AboutPage',
  ],
  '/contact': [
    'Contact AxeomLabs | Robotics Projects & Partnerships',
    'Contact the AxeomLabs team about robotics projects, engineering collaborations and research partnerships for remote and hazardous environments.',
    'Contact',
    'ContactPage',
  ],
  '/privacy-policy': [
    'Privacy Policy | AxeomLabs',
    'Learn what information AxeomLabs receives through enquiries, how we use and retain it, and how to contact us about your data.',
    'Privacy Policy',
  ],
  '/terms-of-service': [
    'Terms of Service | AxeomLabs',
    'Read the terms for using the AxeomLabs website, contacting the team and accessing our robotics research and engineering materials.',
    'Terms of Service',
  ],
  '/cookie-policy': [
    'Cookie Policy | AxeomLabs',
    'Find out how the AxeomLabs website handles cookies, browser storage and third-party services.',
    'Cookie Policy',
  ],
}
const missing = [
  'Page Not Found | AxeomLabs',
  'This page could not be found. Return to the AxeomLabs homepage.',
]
const orgId = origin + '/#organization',
  siteId = origin + '/#website'
const organization = {
  '@type': 'Organization',
  '@id': orgId,
  name: 'AxeomLabs',
  alternateName: 'Axeom Labs',
  url: origin + '/',
  foundingDate: '2024',
  email: 'founder@axeomlabs.in',
  logo: origin + '/android-chrome-512x512.png',
  description: pages['/'][1],
  sameAs: [
    'https://www.linkedin.com/company/axeomlabs',
    'https://github.com/AxeomLabs',
    'https://x.com/axeomlabs',
  ],
  founder: FOUNDERS.map((person) => ({
    '@type': 'Person',
    name: person.name,
    jobTitle: person.role,
    ...(person.portfolio && { '@id': person.portfolio + '#person', url: person.portfolio }),
    worksFor: { '@id': orgId },
    sameAs: [person.linkedin],
  })),
  knowsAbout: [
    'Space robotics',
    'Remote inspection',
    'Autonomous construction',
    'Material handling',
    'Robotic control systems',
  ],
}
const website = {
  '@type': 'WebSite',
  '@id': siteId,
  url: origin + '/',
  name: 'AxeomLabs',
  alternateName: 'Axeom Labs',
  inLanguage: 'en',
  publisher: { '@id': orgId },
}
function graph(path) {
  const [name, description, label, type] = pages[path],
    url = origin + path
  const page = {
    '@type': type || 'WebPage',
    '@id': url + '#page',
    url,
    name,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': siteId },
    about: { '@id': orgId },
  }
  const entries = [organization, website, page]
  if (label) {
    page.breadcrumb = { '@id': url + '#breadcrumb' }
    entries.push({
      '@type': 'BreadcrumbList',
      ...page.breadcrumb,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'AxeomLabs', item: origin + '/' },
        { '@type': 'ListItem', position: 2, name: label, item: url },
      ],
    })
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': entries }).replaceAll('<', '\\u003c')
}

function escape(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

// Only the fixed route table supplies values for HTML. Unrecognised URLs use the 404 metadata.
export function headMarkup(path) {
  const found = Object.hasOwn(pages, path)
  const [title, description] = found ? pages[path] : missing
  const tags = [
    '<title data-page>' + escape(title) + '</title>',
    '<meta data-page name="description" content="' + escape(description) + '">',
    '<meta data-page name="robots" content="' +
      (found ? 'index, follow, max-image-preview:large' : 'noindex, follow') +
      '">',
  ]
  if (found) {
    const url = origin + path,
      image = origin + '/og-image.jpg'
    tags.push('<link data-page rel="canonical" href="' + url + '">')
    const properties = {
      'og:type': 'website',
      'og:site_name': 'AxeomLabs',
      'og:url': url,
      'og:title': title,
      'og:description': description,
      'og:image': image,
      'og:image:width': '1440',
      'og:image:height': '900',
      'og:image:alt': 'AxeomLabs space robotics and autonomy, with the Moon in orbit',
      'twitter:card': 'summary_large_image',
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': image,
    }
    for (const [name, value] of Object.entries(properties)) {
      tags.push(
        '<meta data-page ' +
          (name.startsWith('og:') ? 'property' : 'name') +
          '="' +
          name +
          '" content="' +
          escape(value) +
          '">',
      )
    }
    tags.push('<script data-page type="application/ld+json">' + graph(path) + '</script>')
  }
  return tags.join('\n')
}

export const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  Object.keys(pages)
    .map((path) => '  <url><loc>' + origin + path + '</loc></url>')
    .join('\n') +
  '\n</urlset>\n'
