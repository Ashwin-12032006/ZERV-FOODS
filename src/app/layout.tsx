import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.scss";
import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";
import Providers from "@/lib/providers";
import { Toaster } from "sonner";
import GlobalModals from "@/components/modals/global-modals";
import { DynamicTitle } from "@/components/dynamic-title";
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
        <DynamicTitle />

          <Header />
          {children}
          <Footer />
          <GlobalModals />
        </Providers>
      </body>
    </html>
  );
}
