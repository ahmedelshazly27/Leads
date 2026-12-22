import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/workspace/workspace.css";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Workspace } from "@/components/sites/flexilab/workspace/workspace";

export const metadata: Metadata = { title: "Workspace | Afterwave" };

export default async function WorkspacePage() {
  const session = await auth();
  if (!session?.user || session.error) redirect("/signin?callbackUrl=/workspace");
  return <Workspace user={{ name: session.user.name ?? session.user.email ?? "You", email: session.user.email ?? "" }} />;
}
