import LandingPage from '@/features/landing/components/landing-page';
import type { Metadata } from 'next';
import { app } from '@/shared/constants/app';
import { env } from '@/env';

export const metadata: Metadata = {
  title: 'Home',
  description: app.description,
  keywords: [
    'rental management software',
    'property management system',
    'tenant management',
    'landlord tools',
    'rent collection',
    'Kenya property management',
  ],
  openGraph: {
    title: `${app.name} | ${app.short_description}`,
    description: app.description,
    url: env.NEXT_PUBLIC_APP_URL,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${app.name} | ${app.short_description}`,
    description: app.description,
  },
  alternates: {
    canonical: env.NEXT_PUBLIC_APP_URL,
  },
};

export default function Page() {
    return <LandingPage />;
}


