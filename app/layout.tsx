import type { Metadata } from "next";
import { DotGothic16, Roboto_Mono } from "next/font/google";
import "./globals.css";

const robotoMono = Roboto_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto-mono",
});

const dotGothic = DotGothic16({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dotgothic",
});

export const metadata: Metadata = {
  title: "Hasan Sheikh — Software Developer",
  description: "Software developer portfolio showcasing projects, skills, and experience",
  keywords: ["portfolio", "web developer", "software developer", "software engineer"],
  authors: [{ name: "Hasan Sheikh" }],
  icons: {
    icon: [
      { url: "/icon", type: "image/png", sizes: "1024x1024" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "1024x1024" }],
  },
  openGraph: {
    title: "Hasan Sheikh — Software Developer",
    description: "Software developer portfolio showcasing projects, skills, and experience",
    type: "website",
  },
};

// Hide the pixel rows and card media before first paint so the reveal animations don't flash.
const preAnimate = `try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('js-animate')}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${robotoMono.variable} ${dotGothic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preAnimate }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
