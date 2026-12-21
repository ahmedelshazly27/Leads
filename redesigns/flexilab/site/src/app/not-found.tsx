import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/insights.css";
import type { Metadata } from "next";
import Link from "next/link";
import { AfterwaveMark, AfterwaveWordmark, ArrowIcon } from "@/components/sites/flexilab/icons";

export const metadata: Metadata = { title: "Not found | Afterwave" };

export default function NotFound() {
  return (
    <div className="fx fxi-404">
      <header className="fxi-404__nav">
        <Link href="/" className="fx-brand" aria-label="Afterwave home">
          <AfterwaveMark size={24} />
          <AfterwaveWordmark />
        </Link>
      </header>
      <main className="fxi-404__content">
        <span className="fx-label">404</span>
        <h1 className="fx-h1 fxi-h1">Signal not found</h1>
        <p className="fxi-404__text">
          The page you&apos;re looking for doesn&apos;t exist — or the link is broken. Let&apos;s get you back on track.
        </p>
        <Link href="/" className="fxi-404__btn">
          Back to Home
          <ArrowIcon />
        </Link>
      </main>
    </div>
  );
}
