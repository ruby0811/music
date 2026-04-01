import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MusicHub | Discover & Share Music",
  description: "A community to curate your music taste and discover new tracks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background text-foreground bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50 via-white to-pink-50 dark:from-indigo-950/40 dark:via-slate-950 dark:to-slate-950 selection:bg-primary selection:text-white flex flex-col">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
