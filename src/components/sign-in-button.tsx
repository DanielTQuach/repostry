"use client";

import { useState } from "react";

import { authClient } from "@/lib/auth-client";

export function SignInButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError(null);
          try {
            const result = await authClient.signIn.social({
              provider: "github",
              callbackURL: "/",
            });
            if (result.error) {
              setError("Could not start GitHub sign-in. Check the OAuth app credentials.");
            }
          } catch {
            setError("Could not start GitHub sign-in. Check the OAuth app credentials.");
          } finally {
            setPending(false);
          }
        }}
        className="inline-flex h-12 items-center justify-center rounded-full bg-foreground px-6 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:opacity-60 dark:hover:bg-[#ccc]"
      >
        {pending ? "Redirecting..." : "Sign in with GitHub"}
      </button>
      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : null}
    </div>
  );
}
