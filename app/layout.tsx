import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Happy Care Clinic",
  icons: { icon: "/images/logo.png", shortcut: "/images/logo.png", apple: "/images/logo.png" },
};

// Same fonts and icon set as the original shared/head.php.
// Each page imports its own CSS file(s), exactly like each PHP page linked its own stylesheet.
// Pages link with plain <a> tags (full page loads, like the original site), so one page's
// body/:root styles never carry over to the next page.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- pages-router rule; the root layout loads on every page */}
        <link href="https://fonts.googleapis.com/css2?family=Ponomar&display=swap" rel="stylesheet" />
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
