import type { Metadata } from "next";
import { Oswald, Work_Sans, IBM_Plex_Mono, Fraunces } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import FormaConnectorScript from "next/script";


const display = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const body = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
});

const serif = Fraunces({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const tag = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-tag",
});

export const metadata: Metadata = {
  title: "WOVN | Stories worth telling",
  description:
    "WOVN exists to tell the stories of those who deserve their story told. Bespoke sportswear for federations, clubs, charities and teams.",
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${display.variable} ${body.variable} ${tag.variable} ${serif.variable} font-body`}
      >
        <Nav />
        <main>{children}</main>
        <Footer />
        <CookieConsent />
      
<FormaConnectorScript id="forma-connector" data-forma-connector="1" src="https://formacms.app/visual-cms.js" strategy="afterInteractive" data-editor="https://formacms.app" data-content="/forma/content.json" data-live="https://formacms.app/api/content?site=8NM818aMws80u9tZ2JsQ5oRr7J85FrE7so8RzW5E9E0" />
</body>
    </html>
  );
}
