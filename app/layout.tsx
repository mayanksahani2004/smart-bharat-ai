// app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from '@/lib/context/AppContext';
import Navbar from '@/components/layout/Navbar';

export const metadata: Metadata = {
  title: 'Smart Bharat – AI-Powered Civic Companion',
  description: 'AI-powered platform helping Indian citizens access government services, report public issues, and receive personalized civic assistance.',
  keywords: 'government services, civic companion, AI assistant, India, complaints, schemes, citizen portal',
  openGraph: {
    title: 'Smart Bharat – AI-Powered Civic Companion',
    description: 'Access 1500+ government schemes, file civic complaints, and get AI-powered assistance in your language.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-bg-primary text-text-primary antialiased">
        <AppProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#13131f',
                color: '#f1f5f9',
                border: '1px solid rgba(99,102,241,0.25)',
                borderRadius: '12px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#34d399', secondary: '#13131f' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#13131f' } },
            }}
          />
        </AppProvider>
      </body>
    </html>
  );
}
