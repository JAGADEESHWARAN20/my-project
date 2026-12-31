import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Jagadeeshwaran — Full-Stack Engineer & UI Designer',
  description:
    'Single-viewport interactive Bento portfolio of Jagadeeshwaran, Full-Stack Engineer and UI Designer building operational dashboards, AI-enabled research workflows, and Methodized Flux.',
  openGraph: {
    title: 'Jagadeeshwaran — Full-Stack Engineer & UI Designer',
    description:
      'Operational dashboards, AI-enabled research workflows, and composable UI libraries.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#eaeae6',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#eaeae6] text-[#111110] antialiased selection:bg-[#ff3b1f]/20">
        {children}
      </body>
    </html>
  );
}
