import { auth } from "@/auth";
import { createKey, handleLeads, LeadError } from "@/lib/lead-drafts";

export const dynamic = "force-dynamic";

// Creates the key the scheduled lead finder uses. The answer is the only time it can be read.
export async function POST() {
  return handleLeads(async () => {
    const s = await auth();
    if (!s?.user) throw new LeadError(401, "unauthenticated");
    return { key: await createKey(s.user.email ?? s.user.name ?? "unknown") };
  });
}
