import { RepoVisibilityFilter } from "@/components/repo-visibility-filter";
import type { GitHubRepo } from "@/lib/github";

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function RepoList({ repos }: { repos: GitHubRepo[] }) {
  if (repos.length === 0) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        No owned repositories found.
      </p>
    );
  }

  return (
    <RepoVisibilityFilter
      items={repos.map((repo) => ({
        id: repo.id,
        private: repo.private,
        content: (
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-full flex-col gap-3 rounded-2xl border border-black/10 p-5 transition-colors hover:border-black/20 hover:bg-black/[.03] dark:border-white/10 dark:hover:border-white/20 dark:hover:bg-white/[.04]"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="min-w-0 font-medium wrap-anywhere text-zinc-950 dark:text-zinc-50">
                {repo.name}
              </span>
              <span className="shrink-0 rounded-full border border-black/10 px-2 py-0.5 text-xs text-zinc-600 dark:border-white/15 dark:text-zinc-400">
                {repo.private ? "Private" : "Public"}
              </span>
            </div>
            {repo.description ? (
              <p
                title={repo.description}
                className="line-clamp-3 text-sm leading-6 wrap-anywhere text-zinc-600 dark:text-zinc-400"
              >
                {repo.description}
              </p>
            ) : null}
            <div className="mt-auto flex flex-wrap gap-3 pt-1 text-xs text-zinc-500 dark:text-zinc-500">
              {repo.language ? <span>{repo.language}</span> : null}
              <span>Updated {formatUpdatedAt(repo.updated_at)}</span>
            </div>
          </a>
        ),
      }))}
    />
  );
}
