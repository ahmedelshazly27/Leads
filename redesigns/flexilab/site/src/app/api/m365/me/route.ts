import type { NextRequest } from "next/server";
import { accessToken, graph, handle } from "@/lib/graph";

type Me = { id: string; displayName: string; jobTitle: string | null; mail: string | null; userPrincipalName: string };

export async function GET(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    return graph<Me>(t, "/me?$select=id,displayName,jobTitle,mail,userPrincipalName");
  });
}
