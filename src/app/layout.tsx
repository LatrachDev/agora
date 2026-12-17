import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import MediaLoader from "@/components/media-loader";
import SmoothMouseFollower from "@/components/SmoothMouseFollower";
const display = localFont({
  src: "./fonts/display.woff2",
  variable: "--serif",
  weight: "400 900",
  display: "swap",
});
const body = localFont({
  src: "./fonts/body.woff2",
  variable: "--sans",
  weight: "100 900",
  display: "swap",
});
const title = "Agora Invest Méditerranée | Entreprendre en Méditerranée";
const description =
  "L’association accompagne les entrepreneurs français dans leurs projets de création, d’investissement et d’implantation en Méditerranée.";
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, locale: "fr_FR", type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={display.variable + " " + body.variable}
      data-booting=""
      data-intro=""
      suppressHydrationWarning
    >
      {/* Browser extensions may inject attributes on body before hydration. */}
      <body id="accueil" suppressHydrationWarning>
        {/* Fail-safe: never keep the page hidden if scripts stall. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "setTimeout(function(){var r=document.documentElement;r.removeAttribute('data-booting');r.removeAttribute('data-intro')},30000)",
          }}
        />
        {children}
        <MediaLoader />
        <noscript>
          <style>
            {
              ".media-loader{display:none}html[data-booting] *{animation-play-state:running!important}"
            }
          </style>
        </noscript>
        <SmoothMouseFollower />
      </body>
    </html>
  );
}

