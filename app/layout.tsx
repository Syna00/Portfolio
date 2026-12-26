import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import ThankYou from "@/src/components/ThankYou";
import "./globals.css";
import { profile } from "@/src/data/portfolio";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: { default: `${profile.name} | Robotics and embedded systems`, template: `%s | ${profile.name}` },
  description: `${profile.role}. ${profile.focus}.`,
  openGraph: { type: "website", siteName: profile.name },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/" className="brand">Seto</Link>
          <div><Link href="/#projects">Projects</Link><Link href="/#experience">Experience</Link><Link href="/#contact">Contact</Link></div>
        </nav>
        <main>{children}</main>
        <ThankYou />
        <footer>{profile.name}. It works on my machine.</footer>
      </body>
    </html>
  );
}
