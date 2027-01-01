"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { MAX_PER_ROW, sharePath } from "@/lib/share";

type RepoItem = {
  id: number;
  private: boolean;
  deployed: boolean;
  content: ReactNode;
};

const allFilters = ["All", "Public", "Private", "Deployed"] as const;
type Filter = (typeof allFilters)[number];

const MIN_CARD_WIDTH = 240;
const GAP = 16;

function matchesFilter(item: RepoItem, filter: Filter) {
  if (filter === "Public") {
    return !item.private;
  }
  if (filter === "Private") {
    return item.private;
  }
  if (filter === "Deployed") {
    return item.deployed;
  }
  return true;
}

export function RepoVisibilityFilter({
  items,
  defaultFilter = "All",
  initialColumns,
  hidePrivate = false,
  shareUsername,
}: {
  items: RepoItem[];
  defaultFilter?: Filter;
  initialColumns?: number;
  hidePrivate?: boolean;
  shareUsername?: string;
}) {
  const filters = hidePrivate
    ? allFilters.filter((option) => option !== "Private")
    : allFilters;
  const [filter, setFilter] = useState<Filter>(defaultFilter);
  const [chosenColumns, setChosenColumns] = useState<number | null>(
    initialColumns ?? null,
  );
  const [autoColumns, setAutoColumns] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const columns = chosenColumns ?? initialColumns ?? autoColumns;
  const perRow = columns ?? 4;
  const shareHint = `Copies a public link. Opens on Deployed with ${perRow} ${
    perRow === 1 ? "project" : "projects"
  } per row. Private repositories are not included.`;
  const shown = items.filter((item) => matchesFilter(item, filter));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const observer = new ResizeObserver(() => {
      const fit = Math.floor(
        (container.clientWidth + GAP) / (MIN_CARD_WIDTH + GAP),
      );
      setAutoColumns(Math.min(MAX_PER_ROW, Math.max(1, fit)));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  async function copyShareLink() {
    if (!shareUsername) {
      return;
    }

    const url = `${window.location.origin}${sharePath(shareUsername, columns ?? 4)}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter repositories"
          className="flex flex-wrap items-center gap-2"
        >
          {filters.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                filter === option
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-950"
                  : "border-black/10 text-zinc-600 hover:bg-black/5 dark:border-white/15 dark:text-zinc-400 dark:hover:bg-white/10"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="whitespace-nowrap">Per row</span>
            <input
              type="range"
              min={1}
              max={MAX_PER_ROW}
              step={1}
              value={columns ?? 4}
              onChange={(event) => setChosenColumns(Number(event.target.value))}
              aria-label="Projects per row"
              className="w-28 cursor-pointer accent-zinc-950 dark:accent-zinc-50"
            />
            <span
              aria-hidden="true"
              className="w-3 font-medium text-zinc-950 tabular-nums dark:text-zinc-50"
            >
              {columns ?? 4}
            </span>
          </label>
          {shareUsername ? (
            <span className="group relative">
              <button
                type="button"
                onClick={copyShareLink}
                aria-describedby="share-link-hint"
                className="rounded-full border border-black/10 px-3 py-1 text-sm font-medium text-zinc-600 transition-colors hover:bg-black/5 dark:border-white/15 dark:text-zinc-400 dark:hover:bg-white/10"
              >
                {copied ? "Copied" : "Copy link"}
              </button>
              <span
                id="share-link-hint"
                role="tooltip"
                className="pointer-events-none absolute top-full right-0 z-20 mt-2 w-64 rounded-xl border border-black/10 bg-white px-3 py-2 text-left text-xs leading-5 text-zinc-600 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-300"
              >
                {shareHint}
              </span>
            </span>
          ) : null}
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="text-zinc-600 dark:text-zinc-400">
          No {filter.toLowerCase()} repositories found.
        </p>
      ) : (
        <ul
          className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-4"
          style={
            columns
              ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
              : undefined
          }
        >
          {shown.map((item) => (
            <li key={item.id} className="min-w-0">
              {item.content}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
