import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/workspace/workspace.css";
import type { Metadata } from "next";
import { Workspace } from "@/components/sites/flexilab/workspace/workspace";

export const metadata: Metadata = { title: "Workspace demo | Afterwave" };

// Public demo with fictional sample data. Never connects to Microsoft 365.
export default function WorkspaceDemoPage() {
  return <Workspace />;
}
