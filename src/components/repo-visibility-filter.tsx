"use client";

import { useState, type ReactNode } from "react";

type RepoItem = {
  id: number;
  private: boolean;
  content: ReactNode;
};

const filters = ["All", "Public", "Private"] as const;
type Filter = (typeof filters)[number];

export function RepoVisibilityFilter({ items }: { items: RepoItem[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const shown = items.filter(
    (item) => filter === "All" || item.private === (filter === "Private"),
  );

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Filter by visibility"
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
      {shown.length === 0 ? (
        <p className="text-zinc-600 dark:text-zinc-400">
          No {filter.toLowerCase()} repositories found.
        </p>
      ) : (
        <ul className="divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10 dark:divide-white/10 dark:border-white/10">
          {shown.map((item) => (
            <li key={item.id}>{item.content}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
