import type { Metadata } from "next";
import "@fontsource/roboto-mono/latin-400.css";
import "@fontsource/roboto-mono/700.css";
import "@fontsource/dotgothic16/latin-400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hasan Sheikh",
  description: "Co-Founder & CTO of Harvora",
  keywords: ["portfolio", "web developer", "software developer", "software engineer"],
  authors: [{ name: "Hasan Sheikh" }],
  icons: {
    icon: [
      { url: "/icon", type: "image/png", sizes: "1024x1024" },
    ],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "1024x1024" }],
  },
  openGraph: {
    title: "Hasan Sheikh",
    description: "Co-Founder & CTO of Harvora",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
