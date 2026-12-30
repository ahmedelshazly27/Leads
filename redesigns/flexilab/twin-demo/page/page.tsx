import "@/components/sites/flexilab/flexilab.css";
import "./twin.css";
import type { Metadata } from "next";
import { TwinView } from "./twin-view";

export const metadata: Metadata = {
  title: "Digital twin | Afterwave",
  description: "A simulated test hall: powertrain, robot health, AI behaviour and battery testing on one record.",
  robots: { index: false, follow: false },
};

export default function TwinPage() {
  return <TwinView />;
}
