import "server-only";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { refresh } from "@/auth";

export const GRAPH = "https://graph.microsoft.com/v1.0";

export class GraphError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Access token for the signed-in user, read from the encrypted session cookie on the server. */
export async function accessToken(req: NextRequest): Promise<string> {
  const secureCookie = req.nextUrl.protocol === "https:";
  let t = await getToken({ req, secret: process.env.AUTH_SECRET, secureCookie });
  if (!t?.accessToken) throw new GraphError(401, "unauthenticated", "Not signed in");
  if (t.expiresAt && Date.now() / 1000 > t.expiresAt - 60) t = await refresh(t);
  if (t.error || !t.accessToken) throw new GraphError(401, "session_expired", "Sign in again");
  return t.accessToken;
}

export async function graph<T>(token: string, path: string, init: RequestInit & { prefer?: string[] } = {}): Promise<T> {
  const { prefer, ...rest } = init;
  const headers = new Headers(rest.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (rest.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (prefer?.length) headers.set("Prefer", prefer.join(", "));
  const res = await fetch(path.startsWith("http") ? path : `${GRAPH}${path}`, { ...rest, headers, cache: "no-store" });
  if (res.status === 202 || res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = (body as { error?: { code?: string; message?: string } }).error;
    throw new GraphError(res.status, e?.code ?? "graph_error", e?.message ?? res.statusText);
  }
  return body as T;
}

/** Runs a Graph call and turns failures into JSON the workspace can show. */
export async function handle(fn: () => Promise<unknown>) {
  try {
    const data = await fn();
    return Response.json(data ?? { ok: true });
  } catch (e) {
    if (e instanceof GraphError) return Response.json({ error: { code: e.code, message: e.message } }, { status: e.status });
    return Response.json({ error: { code: "server_error", message: "Something went wrong" } }, { status: 500 });
  }
}

/** Partial results: one missing licence or permission must not blank the whole workspace. */
export async function settle<T>(p: Promise<T>): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    return { ok: true, data: await p };
  } catch (e) {
    return { ok: false, error: e instanceof GraphError ? `${e.code}: ${e.message}` : "unavailable" };
  }
}
