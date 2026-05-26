import type {Metadata} from 'next';
import './globals.css'; // Global styles
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'EventHub Kampus — Campus Event Management Platform',
  description: 'Manage active campus event registrations, coordinate division task boards, and consult with the embedded state-aware AI coordinator assistant.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="id" className={`${inter.variable}`}>
      <body suppressHydrationWarning className="font-sans bg-slate-900 text-slate-100 antialiased">{children}</body>
    </html>
  );
}

