import "@/components/sites/flexilab/flexilab.css";
import "./signin.css";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, authConfigured, signIn } from "@/auth";
import { AfterwaveMark } from "@/components/sites/flexilab/icons";

export const metadata: Metadata = { title: "Sign in | Afterwave" };

const messages: Record<string, string> = {
  AccessDenied: "This account isn't allowed into the workspace.",
  Configuration: "Microsoft sign-in isn't set up correctly on the server.",
  OAuthCallbackError: "Microsoft didn't complete the sign-in. Try again.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const { callbackUrl, error } = await searchParams;
  const next = callbackUrl?.startsWith("/") ? callbackUrl : "/workspace";
  const session = authConfigured ? await auth() : null;
  if (session?.user && !session.error) redirect(next);

  return (
    <div className="fx fxs">
      <main className="fxs-card">
        <AfterwaveMark size={40} />
        <h1>Company OS</h1>
        <p className="fxs-sub">Sign in with your work Microsoft account. Mail, calendar, Teams and OneDrive open with your own permissions.</p>
        {error && <p className="fxs-err">{messages[error] ?? "Sign-in failed. Try again."}</p>}
        {authConfigured ? (
          <form
            action={async () => {
              "use server";
              await signIn("microsoft-entra-id", { redirectTo: next });
            }}
          >
            <button type="submit" className="fxs-ms">
              <svg width="18" height="18" viewBox="0 0 21 21" aria-hidden>
                <rect x="1" y="1" width="9" height="9" fill="#f25022" />
                <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
                <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
              </svg>
              Sign in with Microsoft
            </button>
          </form>
        ) : (
          <p className="fxs-err">Microsoft sign-in is not configured on this deployment yet.</p>
        )}
        <div className="fxs-foot">
          <Link href="/workspace/demo">View the demo with sample data</Link>
          <Link href="/">Back to site</Link>
        </div>
      </main>
    </div>
  );
}
