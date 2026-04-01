import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "CookBase - Discover & Save Delicious Recipes",
  description: "A modern recipe collection featuring delicious meals with full nutrition facts. Browse, search, and save your favorite recipes.",
  keywords: ["recipes", "cooking", "nutrition", "food", "meals"],
  openGraph: {
    title: "CookBase - Discover & Save Delicious Recipes",
    description: "A modern recipe collection featuring delicious meals with full nutrition facts.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${dmSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#faf9f7] text-[#2d2a26]">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
