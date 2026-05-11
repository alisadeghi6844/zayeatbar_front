import type { Metadata } from 'next';
import './globals.css';
import { ErrorBoundary, ScrollToTopOnRouteChange } from '@/components';
import { QueryProvider } from '@/components/providers/query-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/toaster';
import { config } from '@/config';

export const metadata: Metadata = {
  title: config.app.name.fa,
  description: config.app.description.fa,
  other: {
    enamad: '43610010',
  },
  icons: {
    icon: config.branding.faviconPath,
    shortcut: config.branding.faviconPath,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        <QueryProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <ErrorBoundary>
              <ScrollToTopOnRouteChange />
              {children}
              <Toaster />
            </ErrorBoundary>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
