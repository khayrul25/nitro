import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const sakana = localFont({
  src: "../../public/fonts/Sakana.ttf",
  variable: "--font-sakana",
  weight: "400",
  display: "swap",
});

const TITLE = "Nitro Energy Drink";
const DESCRIPTION =
  "Nitro energy drink: zero sugar, high intensity, five flavours. Producing since 2002.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${sakana.variable}`}>
      <body>{children}</body>
    </html>
  );
}
