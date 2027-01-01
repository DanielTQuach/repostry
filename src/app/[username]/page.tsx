import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { RepoList } from "@/components/repo-list";
import { getPublicGitHubUser, listPublicRepos } from "@/lib/github-public";
import { parsePerRow, sharePath } from "@/lib/share";

type SharePageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ perRow?: string | string[] }>;
};

function ShareFallback() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16 text-zinc-600 dark:text-zinc-400">
      Loading...
    </div>
  );
}

export async function generateMetadata({
  params,
  searchParams,
}: SharePageProps): Promise<Metadata> {
  const { username } = await params;
  const perRow = parsePerRow((await searchParams).perRow) ?? 4;
  const user = await getPublicGitHubUser(username);

  if (!user) {
    return { title: "Repositories not found" };
  }

  const title = `${user.login}'s repositories`;
  const description = `Public repositories from ${user.login}, starting with deployed projects.`;
  const image = `/api/og?username=${encodeURIComponent(user.login)}&perRow=${perRow}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: sharePath(user.login, perRow),
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

async function ShareContent({ params, searchParams }: SharePageProps) {
  await connection();
  const { username } = await params;
  const perRow = parsePerRow((await searchParams).perRow);
  const user = await getPublicGitHubUser(username);

  if (!user) {
    notFound();
  }

  let repos: Awaited<ReturnType<typeof listPublicRepos>> = [];
  let error: string | null = null;

  try {
    repos = await listPublicRepos(user.login);
  } catch {
    error = "Could not load public repositories from GitHub.";
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-black/10 dark:border-white/10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <Link
              href="/"
              className="text-sm font-medium text-zinc-950 dark:text-zinc-50"
            >
              repostry
            </Link>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {user.login}
            </p>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {user.login}&apos;s repositories
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Public repositories, starting with deployed projects.
          </p>
        </div>
        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : (
          <RepoList
            repos={repos}
            defaultFilter="Deployed"
            initialColumns={perRow}
            hidePrivate
            emptyMessage="No public repositories found."
          />
        )}
      </main>
    </div>
  );
}

export default function SharePage(props: SharePageProps) {
  return (
    <Suspense fallback={<ShareFallback />}>
      <ShareContent {...props} />
    </Suspense>
  );
}
