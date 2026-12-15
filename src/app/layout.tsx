import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { getUser } from "../lib/auth/server";
import { LogoutButton } from "../components/auth/logout-button";
import { NavLinks } from "../components/navigation/nav-links";
import { ThemeToggle } from "../components/theme/theme-toggle";

const sansFont = Geist({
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
        <header className="site-header">
          <div className="site-header-inner">
            <a className="brand" href={user ? "/dashboard" : "/login"}>
              <span className="brand-mark" aria-hidden="true">W</span>
              <span translate="no">Wortara</span>
            </a>
            {user ? (
              <nav className="site-nav" aria-label="Main">
                <NavLinks />
              </nav>
            ) : null}
            {user ? (
              <div className="header-auth">
                <ThemeToggle />
                <span className="muted header-email">{user.email}</span>
                <LogoutButton />
              </div>
            ) : (
              <div className="header-auth">
                <ThemeToggle />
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