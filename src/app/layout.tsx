import React from "react";
import type { Metadata } from "next";
import { Inter, Montserrat, Raleway, Lexend } from "next/font/google";
import "./globals.scss";
import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";
import Providers from "@/lib/providers";
import { Toaster } from "sonner";
import GlobalModals from "@/components/modals/global-modals";
import { DynamicCanonical } from "@/components/dynamic-canonical";

import { SEOService } from "@/services/seo.service";
import { headers } from "next/headers";
import localFont from 'next/font/local';


export const dynamic = 'force-dynamic';

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  variable: "--font-inter",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  variable: "--font-montserrat",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const raleway = Raleway({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  variable: "--font-raleway",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const proxima = localFont({
  src: [
    {
      path: "./fonts/ProximaNova-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/ProximaNova-Bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/ProximaNova-ExtraBold.otf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-proxima",
  display: "swap",
  fallback: ["Montserrat", "sans-serif"],
});

const lexend = Lexend({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-lexend",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const headersList = await headers();
    const host = headersList.get('host') || '';
    const protocol = headersList.get('x-forwarded-proto') || 'https';

    const metaData = await SEOService.generateTitle(host, protocol);

    const metadata: Metadata = {
      title: metaData.metaTitle,
      description: metaData.metaDescription,
    };

    if (metaData.faviconUrl) {
      metadata.icons = {
        icon: metaData.faviconUrl,
        shortcut: metaData.faviconUrl,
        apple: metaData.faviconUrl,
      };
    }

    return metadata;
  } catch (error) {
    console.error('Error generating metadata:', error);
    return {
      title: 'Restaurant Menu - Order Online',
      description: "Web App for zerv Customer",
    };
  }
}

async function generateSchemaScript(): Promise<string | null> {
  try {
    const headersList = await headers();
    const host = headersList.get('host') || '';
    const protocol = headersList.get('x-forwarded-proto') || 'https';

    return await SEOService.generateSchema(host, protocol);
  } catch (error) {
    console.error('Error generating schema:', error);
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const schemaScript = await generateSchemaScript();

  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}";`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(function(registration) {
                    console.log('ServiceWorker registration successful with scope: ', registration.scope);
                  }, function(err) {
                    console.log('ServiceWorker registration failed: ', err);
                  });
                });
              }
            `,
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${montserrat.variable} ${raleway.variable} ${lexend.variable} ${proxima.variable} antialiased `}
        suppressHydrationWarning={true}
      >
        <DynamicCanonical />
        {schemaScript && (
          <script
            id="structured-location-data"
            type="application/ld+json"
            data-nscript="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: schemaScript,
            }}
          />
        )}
        <Toaster
          position="top-center"
          toastOptions={{
            classNames: {
              error: "!bg-red-500 !text-white !border-transparent",
              success: "!text-emerald-600 !border-transparent",
              warning: "!text-yellow-500 !border-transparent",
              info: "!text-sky-500 !border-transparent",
            },
          }}
          duration={2000}
        />
        <Providers>
          <Header />
          {children}
          <Footer />
          <GlobalModals />
        </Providers>
      </body>
    </html>
  );
}
