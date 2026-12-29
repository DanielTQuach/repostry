"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import type { RepoThumbnailSource } from "@/lib/repo-thumbnail";

const MAX_RETRIES = 4;
const RETRY_MS = 3000;

export function RepoThumbnail({
  name,
  sources,
}: {
  name: string;
  sources: RepoThumbnailSource[];
}) {
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const source = sources[index];

  function next() {
    setIndex((current) => current + 1);
    setAttempt(0);
    setWaiting(false);
    setLoaded(false);
  }

  useEffect(() => {
    if (!waiting) {
      return;
    }

    const timer = setTimeout(() => {
      setWaiting(false);
      setAttempt((current) => current + 1);
    }, RETRY_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  return (
    <div className="relative flex min-h-0 items-center justify-center overflow-hidden border-b border-black/10 bg-zinc-100 dark:border-white/10 dark:bg-zinc-900">
      <span
        aria-hidden="true"
        className="text-3xl font-semibold text-zinc-400 uppercase dark:text-zinc-600"
      >
        {name.slice(0, 2)}
      </span>
      {source ? (
        <Image
          key={`${index}-${attempt}`}
          src={attempt ? `${source.src}&attempt=${attempt}` : source.src}
          alt=""
          fill
          unoptimized
          referrerPolicy="no-referrer"
          onError={next}
          onLoad={(event) => {
            // mShots returns a 400x300 placeholder while a screenshot is generated.
            const image = event.currentTarget;
            if (
              source.kind === "website" &&
              image.naturalWidth === 400 &&
              image.naturalHeight === 300
            ) {
              if (attempt < MAX_RETRIES) {
                setWaiting(true);
              } else {
                next();
              }
              return;
            }
            setLoaded(true);
          }}
          className={`${
            source.kind === "github"
              ? "bg-white object-contain"
              : "object-cover object-top"
          } transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : null}
    </div>
  );
}
