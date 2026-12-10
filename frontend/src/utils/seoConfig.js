import { DEFAULT_TITLE, DEFAULT_DESCRIPTION } from '../hooks/useSEO';

const SITE_TITLE = 'Trendorabay';
const t = (name) => `${name} | ${SITE_TITLE}`;

// Ordered list: first match wins. Detail routes get generic titles that the
// page components override with real data once it loads.
const ROUTES = [
  // Home
  { pattern: /^\/$/, title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },

  // Content
  { pattern: /^\/stories$/, title: t('Stories'), description: 'Latest stories, culture, business and community reporting from Trendorabay.' },
  { pattern: /^\/stories\/[^/]+/, title: t('Story'), description: 'Read this story on Trendorabay.' },
  { pattern: /^\/share\/story\//, title: t('Shared Story'), description: 'Read this story on Trendorabay.', noindex: true },
  { pattern: /^\/magazines$/, title: t('Magazines'), description: 'Digital magazines featuring stories, culture, business and creativity.' },
  { pattern: /^\/magazines\/[^/]+/, title: t('Magazine'), description: 'Read this magazine on Trendorabay.' },
  { pattern: /^\/gallery$/, title: t('Gallery'), description: 'Photo galleries from Trendorabay — culture, events and community moments.' },
  { pattern: /^\/podcasts$/, title: t('Podcasts'), description: 'Listen to Trendorabay podcasts — conversations beyond the headlines, real stories and ideas from people shaping Africa\'s next chapter.' },

  // Community
  { pattern: /^\/communities$/, title: t('Communities'), description: 'Join Trendorabay communities and connect with creators, professionals and culture lovers.' },
  { pattern: /^\/community\/music$/, title: t('Music Community'), description: 'The Trendorabay music community — artists, fans and the culture around the sound.' },
  { pattern: /^\/community\/[^/]+/, title: t('Community'), description: 'Join this Trendorabay community.' },
  { pattern: /^\/events$/, title: t('Events'), description: 'Upcoming events, meetups and experiences on Trendorabay.' },
  { pattern: /^\/opportunities$/, title: t('Opportunities'), description: 'Opportunities, grants, jobs and collaborations on Trendorabay.' },
  { pattern: /^\/opportunities\/[^/]+/, title: t('Opportunity'), description: 'View this opportunity on Trendorabay.' },

  // Marketplace & business
  { pattern: /^\/marketplace$/, title: t('Marketplace'), description: 'Shop products and services from creators and businesses on Trendorabay.' },
  { pattern: /^\/merchandise$/, title: t('Marketplace'), description: 'Shop products and services from creators and businesses on Trendorabay.' },
  { pattern: /^\/store$/, title: t('Marketplace'), description: 'Shop products and services from creators and businesses on Trendorabay.' },
  { pattern: /^\/store\/[^/]+/, title: t('Store'), description: 'Visit this store on Trendorabay.' },
  { pattern: /^\/product\/[^/]+/, title: t('Product'), description: 'View this product on Trendorabay.' },
  { pattern: /^\/merch\/[^/]+/, title: t('Product'), description: 'Official Trendorabay merchandise.' },
  { pattern: /^\/business$/, title: t('Businesses'), description: 'Discover businesses and creators on Trendorabay.' },
  { pattern: /^\/business\/[^/]+/, title: t('Business'), description: 'View this business profile on Trendorabay.' },
  { pattern: /^\/creator\/[^/]+/, title: t('Creator'), description: 'View this creator profile on Trendorabay.' },
  { pattern: /^\/service\/[^/]+/, title: t('Service'), description: 'View this service on Trendorabay.' },
  { pattern: /^\/creators$/, title: t('Creators'), description: 'Meet the creators on Trendorabay.' },
  {
    pattern: /^\/category\/([^/]+)/,
    title: (m) => t(decodeURIComponent(m[1]).replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())),
    description: (m) => `Browse ${decodeURIComponent(m[1]).replace(/[-_]/g, ' ')} on Trendorabay.`,
  },

  // Info pages
  { pattern: /^\/about$/, title: t('About Us'), description: 'Learn about Trendorabay — a digital media platform for stories, culture and community.' },
  { pattern: /^\/contact$/, title: t('Contact'), description: 'Get in touch with the Trendorabay team.' },
  { pattern: /^\/writers$/, title: t('Writers'), description: 'Meet the writers and contributors at Trendorabay.' },
  { pattern: /^\/innovation$/, title: t('Innovation'), description: 'Innovation stories and ideas from Trendorabay.' },
  { pattern: /^\/partner$/, title: t('Partner With Us'), description: 'Partner with Trendorabay to reach a culture-driven audience.' },
  { pattern: /^\/partner-with-us$/, title: t('Partner With Us'), description: 'Partner with Trendorabay to reach a culture-driven audience.' },
  { pattern: /^\/advertise$/, title: t('Advertise'), description: 'Advertise on Trendorabay and reach our audience.' },
  { pattern: /^\/subscribe$/, title: t('Subscribe'), description: 'Subscribe to Trendorabay for stories, magazines and culture.' },
  { pattern: /^\/donate$/, title: t('Donate'), description: 'Support Trendorabay and independent storytelling.' },
  { pattern: /^\/terms$/, title: t('Terms of Service'), description: 'Trendorabay terms of service.' },
  { pattern: /^\/privacy$/, title: t('Privacy Policy'), description: 'How Trendorabay collects and uses your data.' },
  { pattern: /^\/search$/, title: t('Search'), description: 'Search Trendorabay stories, magazines and creators.', noindex: true },

  // Auth (not indexed)
  { pattern: /^\/(login|signup|forgot-password)$/, title: t('Sign In'), description: 'Sign in to your Trendorabay account.', noindex: true },

  // Account (private)
  { pattern: /^\/(profile|dashboard|orders|settings)$/, title: t('My Account'), description: 'Your Trendorabay account.', noindex: true },
  { pattern: /^\/cart$/, title: t('Cart'), description: 'Your Trendorabay cart.', noindex: true },
  { pattern: /^\/checkout/, title: t('Checkout'), description: 'Checkout on Trendorabay.', noindex: true },
  { pattern: /^\/seller-registration$|^\/creator-registration$/, title: t('Register'), description: 'Register as a seller or creator on Trendorabay.' },

  // 404
  { pattern: /.*/, title: t('Page Not Found'), description: 'The page you are looking for does not exist.', noindex: true },
];

export function getRouteSEO(pathname) {
  for (const route of ROUTES) {
    const match = pathname.match(route.pattern);
    if (match) {
      return {
        title: typeof route.title === 'function' ? route.title(match) : route.title,
        description: typeof route.description === 'function' ? route.description(match) : route.description,
        noindex: route.noindex || false,
      };
    }
  }
  return { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, noindex: false };
}
