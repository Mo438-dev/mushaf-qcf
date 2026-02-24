import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'QCF Mushaf Viewer',
  description: 'Pixel-perfect Mushaf using QCF v2 glyphs'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
