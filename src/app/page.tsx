import { headers } from "next/headers";
import { Suspense } from "react";

import { RepoList } from "@/components/repo-list";
import { SignInButton } from "@/components/sign-in-button";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth";
import { getGitHubLogin, listOwnedRepos } from "@/lib/github";

function HomeFallback() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16 text-zinc-600 dark:text-zinc-400">
      Loading...
    </div>
  );
}

async function HomeContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-16">
        <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase">
          repostry
        </p>
        <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          View your GitHub repositories in one list.
        </h1>
        <p className="max-w-lg text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Sign in with GitHub to see the public and private repositories you
          own.
        </p>
        <div>
          <SignInButton />
        </div>
      </main>
    );
  }

  let username = session.user.name;
  let repos: Awaited<ReturnType<typeof listOwnedRepos>> = [];
  let error: string | null = null;

  try {
    const [login, ownedRepos] = await Promise.all([
      getGitHubLogin(),
      listOwnedRepos(),
    ]);
    username = login ?? username;
    repos = ownedRepos;
  } catch {
    error = "Could not load repositories from GitHub. Sign in again and retry.";
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-black/10 dark:border-white/10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
              repostry
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {username}
            </p>
          </div>
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Your repositories
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Owned public and private repositories.
          </p>
        </div>
        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : (
          <RepoList repos={repos} shareUsername={username ?? undefined} />
        )}
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}
