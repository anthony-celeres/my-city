import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Celeres City — Anthony L. Celeres',
  description: 'Explore the interactive 3D portfolio of Anthony L. Celeres.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
