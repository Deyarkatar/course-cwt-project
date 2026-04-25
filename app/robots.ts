import type { MetadataRoute } from 'next';

function getBaseUrl(): string {
  return process.env.APP_URL?.trim() || 'http://localhost:3000';
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/*/auth/', '/*/checkout/', '/*/payment/', '/*/dashboard/']
      }
    ],
    sitemap: new URL('/sitemap.xml', getBaseUrl()).toString()
  };
}