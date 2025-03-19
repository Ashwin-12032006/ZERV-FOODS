import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.scss";
import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";
import Providers from "@/lib/providers";
import { Toaster } from "sonner";
import GlobalModals from "@/components/modals/global-modals";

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

export const metadata: Metadata = {
  title: "Ohana Customer",
  description: "Web App for Ohana Customer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}";`,
          }}
        />
      </head>
      <body className={`${inter.variable} ${montserrat.variable} antialiased`}>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#fff',
              color: '#363636',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            },
            success: {
              style: {
                background: '#dcfce7',
                border: '1px solid #22c55e',
                color: '#166534',
              },
            },
            error: {
              style: {
                background: '#fee2e2',
                border: '1px solid #ef4444',
                color: '#991b1b',
              },
            },
            warning: {
              style: {
                background: '#fef3c7',
                border: '1px solid #f59e0b',
                color: '#92400e',
              },
            },
          }}
          duration={4000}
          closeButton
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
