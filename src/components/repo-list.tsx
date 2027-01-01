import { RepoDescription } from "@/components/repo-description";
import { RepoThumbnail } from "@/components/repo-thumbnail";
import { RepoVisibilityFilter } from "@/components/repo-visibility-filter";
import type { GitHubRepo } from "@/lib/github";
import { getRepoThumbnails } from "@/lib/repo-thumbnail";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatUpdatedAt(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-");
  const monthName = MONTHS[Number(month) - 1];
  if (!year || !monthName || !day) {
    return value;
  }

  return `${monthName} ${Number(day)}, ${year}`;
}

export function RepoList({
  repos,
  defaultFilter,
  initialColumns,
  hidePrivate,
  shareUsername,
  emptyMessage = "No owned repositories found.",
}: {
  repos: GitHubRepo[];
  defaultFilter?: "All" | "Public" | "Private" | "Deployed";
  initialColumns?: number;
  hidePrivate?: boolean;
  shareUsername?: string;
  emptyMessage?: string;
}) {
  if (repos.length === 0) {
    return <p className="text-zinc-600 dark:text-zinc-400">{emptyMessage}</p>;
  }

  return (
    <RepoVisibilityFilter
      defaultFilter={defaultFilter}
      initialColumns={initialColumns}
      hidePrivate={hidePrivate}
      shareUsername={shareUsername}
      items={repos.map((repo) => ({
        id: repo.id,
        private: repo.private,
        deployed: repo.deployed,
        content: (
          <article className="@container relative grid aspect-square w-full grid-cols-1 grid-rows-[minmax(0,2fr)_minmax(0,1fr)] overflow-clip rounded-2xl border border-black/10 transition-colors hover:border-black/20 hover:bg-black/[.03] dark:border-white/10 dark:hover:border-white/20 dark:hover:bg-white/[.04]">
            <RepoThumbnail name={repo.name} sources={getRepoThumbnails(repo)} />
            <div className="flex min-h-0 min-w-0 flex-col justify-between px-3 py-2 @max-[15rem]:px-2 @max-[15rem]:py-1">
              <div className="flex items-center justify-between gap-2">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={repo.name}
                  className="min-w-0 truncate text-sm font-medium text-zinc-950 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-zinc-500 dark:text-zinc-50"
                >
                  {repo.name}
                </a>
                <span className="shrink-0 rounded-full border border-black/10 px-1.5 text-[0.6875rem] leading-4 text-zinc-600 dark:border-white/15 dark:text-zinc-400">
                  {repo.private ? "Private" : "Public"}
                </span>
              </div>
              <div className="h-4">
                {repo.description ? (
                  <RepoDescription
                    name={repo.name}
                    description={repo.description}
                  />
                ) : null}
              </div>
              <div className="flex gap-3 text-xs whitespace-nowrap text-zinc-500 @max-[15rem]:gap-2 @max-[15rem]:text-[0.6875rem] dark:text-zinc-500">
                {repo.language ? (
                  <span className="truncate">{repo.language}</span>
                ) : null}
                <span className="max-w-full shrink-0 truncate">
                  Updated {formatUpdatedAt(repo.updated_at)}
                </span>
              </div>
            </div>
          </article>
        ),
      }))}
    />
  );
}
