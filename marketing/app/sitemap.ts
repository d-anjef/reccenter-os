// marketing/app/sitemap.ts

import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/constants'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE.url

  const routes = [
    { path: '',                priority: 1.0,  freq: 'weekly' as const  },
    { path: '/features',       priority: 0.9,  freq: 'monthly' as const },
    { path: '/pricing',        priority: 0.9,  freq: 'monthly' as const },
    { path: '/about',          priority: 0.7,  freq: 'monthly' as const },
    { path: '/contact',        priority: 0.6,  freq: 'monthly' as const },
    { path: '/demo',           priority: 0.8,  freq: 'monthly' as const },
    { path: '/terms',          priority: 0.3,  freq: 'yearly' as const  },
    { path: '/privacy',        priority: 0.3,  freq: 'yearly' as const  },
    { path: '/refund-policy',  priority: 0.3,  freq: 'yearly' as const  },
    { path: '/cookies',        priority: 0.3,  freq: 'yearly' as const  },
  ]

  return routes.map(({ path, priority, freq }) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: freq,
    priority,
  }))
}