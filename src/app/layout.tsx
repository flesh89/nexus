'use client';

import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { AppProvider, useAppContext } from '@/context/app-context';
import { ThemeProvider } from '@/context/theme-provider';
import { PT_Sans } from 'next/font/google';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import MainLayout from '@/components/main-layout';
import WelcomePopup from '@/components/welcome-popup';
import { Starfield } from '@/components/ui/starfield';


const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-pt-sans',
});

function RootContent({ children }: { children: React.ReactNode }) {
  const { state } = useAppContext();

  useEffect(() => {
    document.body.classList.toggle('zen-mode', state.focusMode);
  }, [state.focusMode]);

  return (
    <>
      <Starfield />
      {!state.isInitialized || !state.user ? (
        children
      ) : (
        <MainLayout>{children}</MainLayout>
      )}
      {state.isInitialized && !state.user && <WelcomePopup />}
      <Toaster />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pageTitle = "Nexus - Il Tuo Compagno di Studio Intelligente";
  const pageDescription = "Nexus è l'app per studenti che unisce AI, gamification e collaborazione. Crea piani di studio, quiz, mappe mentali e ripassa con un tutor intelligente.";

  return (
    <html lang="it" suppressHydrationWarning>
      <head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content="nexus app studio, assistente ai per studenti, nexus smart study, app gamification studio, piani di studio ai, quiz generator, tutor ai, collaborazione studenti" />
        <meta name="author" content="Arun Maso" />
        
        {/* Web App Manifest */}
        <link rel="manifest" href="/manifest.json" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://nexus.vercel.app/" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content="https://nexus.vercel.app/og-image.png" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://nexus.vercel.app/" />
        <meta property="twitter:title" content={pageTitle} />
        <meta property="twitter:description" content={pageDescription} />
        <meta property="twitter:image" content="https://nexus.vercel.app/og-image.png" />

        <meta name="application-name" content="Nexus" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Nexus" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <meta name="msapplication-TileColor" content="#0B1E4A" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="theme-color" content="#0B1E4A" />
      </head>
      <body className={cn(ptSans.variable, "font-sans antialiased")}>
        <AppProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <RootContent>{children}</RootContent>
          </ThemeProvider>
        </AppProvider>
      </body>
    </html>
  );
}
