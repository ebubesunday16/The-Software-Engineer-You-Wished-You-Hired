import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import localFont from 'next/font/local'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Emmanuel Sunday — The Product Engineer you wish you hired",
  description:
    "Emmanuel Sunday is a product engineer with a BSc in Computer Science and four years building healthcare and fintech software. He closes the gap between what customers want and the engineering behind it — web apps, mobile apps, AI agents — products that hold up when real people rely on them.",
  applicationName: "Emmanuel Sunday's Portfolio",
  authors: [{ name: "Emmanuel Sunday", url: "https://www.linkedin.com/in/emannsunday/" }],
  creator: "Emmanuel Sunday",
  keywords: [
    "Emmanuel Sunday",
    "product engineer",
    "full-stack developer",
    "web applications",
    "mobile applications",
    "AI agents",
    "healthcare software",
    "fintech software",
    "React",
    "Next.js",
    "React Native",
    "Node.js",
    "NestJS",
    "portfolio",
  ],
  openGraph: {
    title: "Emmanuel Sunday — The Product Engineer you wish you hired",
    description:
      "I build web applications, mobile applications, and AI agents that users actually enjoy — products that hold up when real people rely on them.",
    siteName: "Emmanuel Sunday's Portfolio",
    locale: "en",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Emmanuel Sunday — The Product Engineer you wish you hired",
    description:
      "Product engineer building web apps, mobile apps, and AI agents for healthcare and fintech.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const champBlack = localFont({
  src: './Champ-Black.woff2',
  variable: '--font-champBlack'
})

const aeonik = localFont({
  src: './Aeonik-Regular.ttf',
  variable: '--font-aeonik'
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased  bg-brand-black mx-auto ${champBlack.variable} ${aeonik.className}`}
      >
        {children}
      </body>
    </html>
  );
}
