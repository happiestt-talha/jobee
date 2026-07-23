import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata = {
  metadataBase: new URL('https://jobee-dashboard.local'),
  title: {
    default: 'Jobee | Real-Time LinkedIn Job Listings & Analytics',
    template: '%s | Jobee',
  },
  description:
    'Explore real-time LinkedIn job scrapes, applicant metrics, company insights, salary ranges, and automated workflow triggers in a sleek dashboard.',
  keywords: [
    'Jobee',
    'LinkedIn Job Scraper',
    'Job Listings Dashboard',
    'Job Search',
    'Career Analytics',
    'Supabase Jobs Table',
    'Next.js Dashboard',
  ],
  authors: [{ name: 'Jobee Team' }],
  creator: 'Jobee',
  publisher: 'Jobee',
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    shortcut: '/favicon.ico',
    apple: '/icon.png',
  },
  openGraph: {
    title: 'Jobee | Real-Time LinkedIn Job Listings & Analytics',
    description:
      'Real-time overview of LinkedIn job postings, metrics, company insights, and applicant tracking.',
    siteName: 'Jobee',
    images: [
      {
        url: '/icon.png',
        width: 512,
        height: 512,
        alt: 'Jobee App Icon',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jobee | Real-Time LinkedIn Job Listings & Analytics',
    description:
      'Real-time overview of LinkedIn job postings, metrics, company insights, and applicant tracking.',
    images: ['/icon.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-200">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange={false}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
