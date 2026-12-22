import type { NextRequest } from "next/server";
import { accessToken, graph, handle, GraphError } from "@/lib/graph";

const SELECT = "id,subject,start,end,isAllDay,isOnlineMeeting,onlineMeeting,organizer,attendees,location,bodyPreview,webLink,showAs,isCancelled";

// Events between start and end (ISO, UTC). Times come back in UTC; the browser shows local time.
export async function GET(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const start = req.nextUrl.searchParams.get("start");
    const end = req.nextUrl.searchParams.get("end");
    if (!start || !end) throw new GraphError(400, "bad_request", "start and end are required");
    const qs = new URLSearchParams({ startDateTime: start, endDateTime: end, $top: "100", $orderby: "start/dateTime", $select: SELECT });
    return graph(t, `/me/calendarView?${qs}`, { prefer: ['outlook.timezone="UTC"'] });
  });
}

// Create a meeting, with a Teams link unless online is false.
export async function POST(req: NextRequest) {
  return handle(async () => {
    const t = await accessToken(req);
    const b = (await req.json()) as { subject: string; start: string; end: string; attendees?: string[]; online?: boolean };
    if (!b.subject?.trim() || !b.start || !b.end) throw new GraphError(400, "bad_request", "subject, start and end are required");
    const online = b.online !== false;
    return graph(t, "/me/events", {
      method: "POST",
      body: JSON.stringify({
        subject: b.subject.trim(),
        start: { dateTime: b.start, timeZone: "UTC" },
        end: { dateTime: b.end, timeZone: "UTC" },
        attendees: (b.attendees ?? []).map((address) => ({ emailAddress: { address }, type: "required" })),
        ...(online ? { isOnlineMeeting: true, onlineMeetingProvider: "teamsForBusiness" } : {}),
      }),
      prefer: ['outlook.timezone="UTC"'],
    });
  });
}
