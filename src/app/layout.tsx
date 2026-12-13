import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { getUser } from "../lib/auth/server";
import { LogoutButton } from "../components/auth/logout-button";

// Approved typography: Geist for headings and body — a single variable family
// keeps the product surface consistent and legible. latin + latin-ext cover the
// latin-1 range German umlauts (ä ö ü ß) live in.
const sansFont = Geist({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wortara — German Vocabulary Learning",
  description:
    "Import, understand and master German vocabulary with spaced repetition for A1–B2 learners.",
  other: {
    "color-scheme": "light dark",
    "theme-color": "#f6fbfa",
  },
};

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/study", label: "Study" },
  { href: "/quiz", label: "Quiz" },
  { href: "/vocabulary", label: "Vocabulary" },
  { href: "/progress", label: "Progress" },
];

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUser();

  return (
    <html lang="en" className={sansFont.variable} style={{ colorScheme: "light dark" }}>
      <head>
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#f6fbfa" />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header">
          <div className="site-header-inner">
            <a className="brand" href={user ? "/dashboard" : "/login"}>
              <span className="brand-mark" aria-hidden="true">W</span>
              <span translate="no">Wortara</span>
            </a>
            {user ? (
              <nav className="site-nav" aria-label="Main">
                {NAV_LINKS.map((link) => (
                  <a key={link.href} href={link.href} className="nav-link">
                    {link.label}
                  </a>
                ))}
              </nav>
            ) : null}
            {user ? (
              <div className="header-auth">
                <span className="muted header-email">{user.email}</span>
                <LogoutButton />
              </div>
            ) : (
              <div className="header-auth">
                <a className="nav-link" href="/login">Log in</a>
                <a className="btn btn-primary nav-cta" href="/register">Create account</a>
              </div>
            )}
          </div>
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
