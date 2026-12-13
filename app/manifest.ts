import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FocusFlow — Daily Matrix PWA',
    short_name: 'FocusFlow',
    description: 'Sistem manajemen tugas personal Anti-Overwhelm & Guilt-Free berbasis Eisenhower Matrix.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0f172a',
    theme_color: '#0f172a',
    icons: [
      {
        src: '/icon-192x192.jpg',
        sizes: '192x192',
        type: 'image/jpg',
        purpose: 'maskable',
      },
      {
        src: '/icon-512x512.jpg',
        sizes: '512x512',
        type: 'image/jpg',
        purpose: 'any',
      },
    ],
  };
}