import type { MetadataRoute } from 'next';

/** Lets phones add Kalivo to the home screen like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kalivo — Fine Art Gallery',
    short_name: 'Kalivo',
    description: 'Original art from reviewed artists, delivered and certified.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fbfaf8',
    theme_color: '#fbfaf8',
    icons: [{ src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' }],
  };
}
