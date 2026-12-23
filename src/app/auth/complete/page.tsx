"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IlaliSpinner } from "@/components/IlaliSpinner";

/**
 * Post-magic-link completion step for the Provider choice on /auth/signup.
 *
 * The better-auth magic-link plugin only persists { email, name } through the
 * link click, so the account type chosen at signup travels in the callbackURL
 * (?role=provider). After verification the user lands here with a live session;
 * this page applies the role via /api/auth/set-role (session-scoped, only
 * parent -> provider is allowed) and forwards to /home.
 *
 * Reads window.location.search directly (no useSearchParams) so the page needs
 * no Suspense boundary.
 */
export default function CompleteSignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const params = new URLSearchParams(window.location.search);
    const role = params.get("role");

    if (role !== "provider") {
      // Unknown or missing role — nothing to apply, go straight home.
      router.replace("/home");
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/auth/set-role", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(
            data.error || "Could not set up your provider account"
          );
        }
        router.replace("/home");
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      }
    })();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper-warm px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md text-center">
        <Link href="/" className="inline-block">
          <span className="text-3xl font-bold text-ilali-600">ILALI</span>
        </Link>

        {error ? (
          <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-8 shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl">
              ⚠️
            </div>
            <h1 className="font-display text-xl font-bold text-ink">
              We couldn&apos;t finish your setup
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              {error}
            </p>
            <Link
              href="/home"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-ilali-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ilali-700"
            >
              Go to dashboard
            </Link>
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-8 shadow-sm">
            <IlaliSpinner size="md" />
            <h1 className="mt-4 font-display text-xl font-bold text-ink">
              Setting up your provider account…
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              Just a moment — this only takes a second.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}