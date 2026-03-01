import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Follow Updates Tracker',
  description: 'Aggregate updates from the people you follow across platforms',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
