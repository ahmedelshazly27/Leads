import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlexiLab | Engineering Test Automation",
  description:
    "FlexiLab helps engineering teams connect laboratory equipment, automate testing, validate measurements, and build reusable test systems.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
