"use client";

import { useEffect, useId, useRef, useState } from "react";

export function RepoDescription({
  name,
  description,
}: {
  name: string;
  description: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) {
      return;
    }

    const observer = new ResizeObserver(() => {
      setTruncated(measure.offsetWidth > container.clientWidth);
    });
    observer.observe(container);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [description]);

  return (
    <div
      ref={containerRef}
      className="relative flex items-center gap-1 overflow-clip text-xs leading-4 text-zinc-600 dark:text-zinc-400"
    >
      <span
        ref={measureRef}
        aria-hidden="true"
        className="invisible absolute whitespace-nowrap"
      >
        {description}
      </span>
      <p className="min-w-0 truncate">{description}</p>
      {truncated ? (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Read more about ${name}`}
          onClick={() => dialogRef.current?.showModal()}
          className="relative z-10 shrink-0 cursor-pointer font-medium whitespace-nowrap text-zinc-950 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-500 dark:text-zinc-50"
        >
          Read more...
        </button>
      ) : null}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
        className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl border border-black/10 bg-white p-0 text-zinc-950 backdrop:bg-black/50 dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-50"
      >
        <div className="flex flex-col gap-3 p-6">
          <h2 id={titleId} className="text-base font-semibold wrap-anywhere">
            {name}
          </h2>
          <p className="max-h-[60vh] overflow-y-auto text-sm leading-6 wrap-anywhere whitespace-pre-wrap text-zinc-600 dark:text-zinc-300">
            {description}
          </p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="self-end rounded-full border border-black/10 px-4 py-1.5 text-sm font-medium transition-colors hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
          >
            Close
          </button>
        </div>
      </dialog>
    </div>
  );
}
