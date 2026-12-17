import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Afterwave | Physical AI assurance",
  description:
    "Afterwave helps industry monitor and validate robots running physical AI, built on Flexilab's engineering test infrastructure.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
