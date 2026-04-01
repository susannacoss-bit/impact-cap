import './globals.css';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'impact-cap',
  description: 'Canadian microcap impact investment screener',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <nav className="nav">
            <Link href="/" className="brand">impact<span>-cap</span></Link>
            <div className="nav-links">
              <Link href="/">Dashboard</Link>
              <Link href="/admin">Admin</Link>
            </div>
          </nav>
          {children}
        </div>
      </body>
    </html>
  );
}
