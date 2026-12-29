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
            className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-black/[.03] dark:hover:bg-white/[.04]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-zinc-950 dark:text-zinc-50">
                {repo.name}
              </span>
              <span className="rounded-full border border-black/10 px-2 py-0.5 text-xs text-zinc-600 dark:border-white/15 dark:text-zinc-400">
                {repo.private ? "Private" : "Public"}
              </span>
            </div>
            {repo.description ? (
              <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {repo.description}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-3 text-xs text-zinc-500 dark:text-zinc-500">
              {repo.language ? <span>{repo.language}</span> : null}
              <span>Updated {formatUpdatedAt(repo.updated_at)}</span>
            </div>
          </a>
        ),
      }))}
    />
  );
}
