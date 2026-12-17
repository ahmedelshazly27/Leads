import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/workspace/workspace.css";
import type { Metadata } from "next";
import { Workspace } from "@/components/sites/flexilab/workspace/workspace";

export const metadata: Metadata = { title: "Workspace | Afterwave" };

export default function WorkspacePage() {
  return <Workspace />;
}
