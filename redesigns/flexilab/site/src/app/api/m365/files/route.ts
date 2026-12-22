import type { NextRequest } from "next/server";
import { accessToken, graph, handle } from "@/lib/graph";

const SELECT = "id,name,size,webUrl,lastModifiedDateTime,lastModifiedBy,file,folder,parentReference";

// ?q= searches OneDrive; ?folder= lists a folder; neither lists the root.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const q = req.nextUrl.searchParams.get("q");
    const folder = req.nextUrl.searchParams.get("folder");
    if (q) return graph(t, `/me/drive/root/search(q='${encodeURIComponent(q.replace(/'/g, "''"))}')?$top=50&$select=${SELECT}`);
    if (req.nextUrl.searchParams.get("recent")) return graph(t, `/me/drive/recent?$top=30`);
    const path = folder ? `/me/drive/items/${encodeURIComponent(folder)}/children` : "/me/drive/root/children";
    return graph(t, `${path}?$top=200&$orderby=name&$select=${SELECT}`);
  });
}
