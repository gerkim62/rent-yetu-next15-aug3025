import LandingPage from '@/features/landing/components/landing-page';
import type { Metadata } from 'next';
import { app } from '@/shared/constants/app';
import { env } from '@/env';

const seoTitle = `${app.name} — Rental Property Management in Kenya`;

export const metadata: Metadata = {
  title: seoTitle,
  description: app.description,
  keywords: [
    'rental management software',
    'property management system',
    'tenant management',
    'landlord tools',
    'rent collection',
    'Kenya property management',
    'property manager',
    'rental tracking',
    'lease management',
  ],
  openGraph: {
    title: seoTitle,
    description: app.description,
    url: env.NEXT_PUBLIC_APP_URL,
    type: 'website',
    siteName: app.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: seoTitle,
    description: app.description,
  },
  alternates: {
    canonical: new URL('/', env.NEXT_PUBLIC_APP_URL).toString(),
  },
};

export default function Page() {
    return <LandingPage />;
}


