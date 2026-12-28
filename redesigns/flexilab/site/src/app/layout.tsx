import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Afterwave | Hardware testing and physical AI",
  description:
    "Afterwave helps engineering teams connect, automate, monitor and validate complex physical systems, from hardware testing to physical AI.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
