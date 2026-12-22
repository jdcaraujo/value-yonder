import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Inter, Newsreader, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import { SiteStars } from "@/components/site-stars";
import { Analytics } from "@/components/analytics";
import { T } from "@/components/t";
import { LiveClock } from "@/components/live-clock";
import { withBase } from "@/lib/base-path";
import { EMAIL, MAILTO } from "@/lib/contact";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://valueyonder.com"),
  title: "Value Yonder — Daniel Araújo",
  description: "AI product leader. Former founder. Writing about what I'm learning.",
  icons: { icon: withBase("/favicon.svg"), apple: withBase("/apple-touch-icon.png") },
  alternates: {
    types: { "application/rss+xml": "/index.xml" },
  },
  openGraph: {
    type: "website",
    siteName: "Value Yonder",
    title: "Value Yonder — Daniel Araújo",
    description: "AI product leader. Former founder. Writing about what I'm learning.",
    locale: "en_PT",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Value Yonder — Daniel Araújo",
    description: "AI product leader. Former founder. Writing about what I'm learning.",
    creator: "@JDanielAraujo",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0f0f10" },
    { media: "(prefers-color-scheme: light)", color: "#ecebe6" },
  ],
};

// Runs before paint to set the theme and UI language (EN/PT), avoiding a flash
// of the wrong colours or copy. Language: saved choice, else the browser's.
const themeInit = `(function(){var d=document.documentElement;try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}d.setAttribute('data-theme',t);}catch(e){d.setAttribute('data-theme','dark');}try{var l=localStorage.getItem('lang');if(l!=='en'&&l!=='pt'){l=(navigator.language||'').toLowerCase().indexOf('pt')===0?'pt':'en';}d.setAttribute('data-lang',l);d.lang=l;}catch(e){d.setAttribute('data-lang','en');}})();`;

const jsonLdWebSite = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Value Yonder",
  "url": "https://valueyonder.com",
};

const jsonLdPerson = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Daniel Araújo",
  "url": "https://valueyonder.com",
  "jobTitle": "Principal Product Manager",
  "email": EMAIL,
  "knowsAbout": ["AI product management", "product strategy", "org design", "startups"],
  "sameAs": [
    "https://www.linkedin.com/in/danielaraujopt/",
    "https://x.com/JDanielAraujo",
    "https://app.thestorygraph.com/profile/danielaraujopt",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <body>
        <script
          // Runs synchronously as the first thing in <body>, before any content
          // paints, so the theme is set with no flash. suppressHydrationWarning
          // stops React re-rendering this executable inline script on the client.
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeInit }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdPerson) }}
        />
        <SiteStars />
        <Nav />
        <main className="pt-4">{children}</main>
        {/* Bottom padding clears the phone's fixed nav bar; desktop keeps it tight so Home fits one screen. */}
        <footer className="page muted small pb-28 md:pb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <i className="live" aria-hidden="true" />
              Portugal · <LiveClock />
            </span>
            <span className="flex flex-wrap items-center gap-4">
              <a href={MAILTO} className="hover:underline"><T en="Get in touch" pt="Fale comigo" /></a>
              <Link href="/about" className="hover:underline"><T en="About" pt="Sobre" /></Link>
              <a href="https://app.thestorygraph.com/profile/danielaraujopt" target="_blank" rel="noopener noreferrer" className="hover:underline">StoryGraph</a>
              <a href="https://www.linkedin.com/in/danielaraujopt/" target="_blank" rel="noopener noreferrer" className="hover:underline">LinkedIn</a>
              <a href="https://x.com/JDanielAraujo" target="_blank" rel="noopener noreferrer" className="hover:underline">X</a>
              <a href={withBase("/index.xml")} className="hover:underline">RSS</a>
            </span>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
