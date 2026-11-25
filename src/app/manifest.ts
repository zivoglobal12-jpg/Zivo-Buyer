import type { MetadataRoute } from 'next';

/** Lets phones add HandiMade to the home screen like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HandiMade — Fine Art Gallery',
    short_name: 'HandiMade',
    description: 'Original art from reviewed artists, delivered and certified.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fbfaf8',
    theme_color: '#fbfaf8',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
