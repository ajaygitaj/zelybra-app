import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: {
    default: 'Zelybra — Premium Celebration Planning',
    template: '%s | Zelybra',
  },
  description:
    'Book verified vendors for weddings, birthdays, anniversaries & more. Kerala\'s trusted celebration marketplace with curated packages.',
  keywords: ['wedding', 'birthday', 'anniversary', 'event planning', 'vendors', 'Kerala', 'Kochi'],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'Zelybra',
    title: 'Zelybra — Premium Celebration Planning',
    description: 'Book verified vendors for your celebrations across Kerala.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zelybra — Premium Celebration Planning',
    description: 'Book verified vendors for your celebrations across Kerala.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
