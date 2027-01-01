import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getUser } from "../lib/auth/server";
import { SiteHeader } from "../components/navigation/site-header";

const sansFont = Inter({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wortara — German Vocabulary Learning",
  description:
    "Learn, practice, and master German vocabulary with spaced repetition for A1–B2 learners.",
};

const THEME_INIT_SCRIPT = `
(() => {
  try {
    const t = localStorage.getItem("wortara-theme");
    if (t === "light" || t === "dark") {
      document.documentElement.setAttribute("data-theme", t);
    }
  } catch {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUser();

  return (
    <html
      lang="en"
      className={sansFont.variable}
      style={{ colorScheme: "light dark" }}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#f6fbfa" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0b1615" media="(prefers-color-scheme: dark)" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader user={user ? { email: user.email } : null} />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}