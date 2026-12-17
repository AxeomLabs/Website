import { authors } from './authors.js'
import { news, storyPath } from './news.js'
import { FOUNDERS } from './company.js'

export const origin = 'https://www.axeomlabs.in'
export const pages = {
  '/': [
    'AxeomLabs | Space Infrastructure, Communications & Computing',
    'AxeomLabs is designing orbital relays and local data centers for lunar and Martian missions, with a focus on infrastructure that multiple operators can share.',
  ],
  '/robotics': [
    'Planetary Robotics | AxeomLabs',
    'AxeomLabs explores how robots could coordinate surface construction, recover equipment and retrieve samples on the Moon and Mars.',
    'Robotics',
  ],
  '/research': [
    'Mission Autonomy Research | AxeomLabs',
    'Our research addresses bandwidth allocation, data synchronization and the limits of autonomous operations during gaps in contact with Earth.',
    'Research',
  ],
  '/systems': [
    'Space Communications & Local Data Centers | AxeomLabs',
    'The proposed AxeomLabs network combines orbital communications, local data processing and mission scheduling for operations on the Moon and Mars.',
    'Systems',
  ],
  '/news': [
    'News & Events | AxeomLabs',
    'Follow PNQN 1 aircraft development, watch research films and explore project milestones, events and announcements from AxeomLabs.',
    'News & Events',
    'CollectionPage',
  ],
  '/founders': [
    'AxeomLabs Founders | Harinandan J V & Abhishek A S',
    'Harinandan J V and Abhishek A S founded AxeomLabs in 2024 to develop communications and computing infrastructure for space missions.',
    'Founders',
    'AboutPage',
  ],
  '/contact': [
    'Contact AxeomLabs | Space Missions & Research',
    'Contact AxeomLabs about mission requirements, research collaborations and partnerships in space communications, computing and robotics.',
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
    'Read the terms for using the AxeomLabs website, contacting the team and accessing our space infrastructure research and engineering materials.',
    'Terms of Service',
  ],
  '/cookie-policy': [
    'Cookie Policy | AxeomLabs',
    'Find out how the AxeomLabs website handles cookies, browser storage and third-party services.',
    'Cookie Policy',
  ],
}
for (const story of news) {
  pages[storyPath(story)] = [story.title + ' | AxeomLabs', story.summary, story.title]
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
    'Space communications',
    'Interplanetary relay networks',
    'Local data centers for space missions',
    'Mission scheduling',
    'Space robotics',
    'Autonomous construction',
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
  const story = news.find(item => storyPath(item) === path)
  if (story) {
    page.mainEntity = { '@id': url + '#article' }
    entries.push({
      '@type': 'NewsArticle', ...page.mainEntity, headline: story.title,
      description: story.summary, datePublished: story.date, articleSection: story.category,
      author: { '@type': 'Person', name: authors[story.author].name, jobTitle: authors[story.author].role, url: authors[story.author].portfolio || authors[story.author].linkedin }, publisher: { '@id': orgId }, mainEntityOfPage: { '@id': page['@id'] },
      ...((story.image || story.poster) && { image: origin + (story.image || story.poster) }),
    })
  }
  if (label) {
    page.breadcrumb = { '@id': url + '#breadcrumb' }
    entries.push({
      '@type': 'BreadcrumbList',
      ...page.breadcrumb,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'AxeomLabs', item: origin + '/' },
        ...(story ? [{ '@type': 'ListItem', position: 2, name: 'News & Events', item: origin + '/news' }] : []),
        { '@type': 'ListItem', position: story ? 3 : 2, name: label, item: url },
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
    const story = news.find(item => storyPath(item) === path)
    const url = origin + path,
      image = origin + (story?.image || story?.poster || '/og-image.jpg')
    tags.push('<link data-page rel="canonical" href="' + url + '">')
    const properties = {
      'og:type': story ? 'article' : 'website',
      'og:site_name': 'AxeomLabs',
      'og:url': url,
      'og:title': title,
      'og:description': description,
      'og:image': image,
      ...(image.endsWith('/og-image.jpg') && { 'og:image:width': '1440', 'og:image:height': '900' }),
      'og:image:alt': story?.alt || story?.caption || 'AxeomLabs, Infrastructure beyond Earth, alongside a view of the Moon',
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
