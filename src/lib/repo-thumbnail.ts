import type { GitHubRepo } from "@/lib/github";

export type RepoThumbnailSource = {
  src: string;
  kind: "website" | "github";
};

function toPublicUrl(value: string | null) {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    const host = url.hostname.toLowerCase();
    const isPublicHost =
      host.includes(".") &&
      !host.endsWith(".local") &&
      !host.endsWith(".localhost") &&
      !host.endsWith(".internal") &&
      !/^[\d.]+$/.test(host);

    if (
      (url.protocol !== "https:" && url.protocol !== "http:") ||
      !isPublicHost ||
      url.username ||
      url.password
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function getPagesUrl(repo: GitHubRepo) {
  if (!repo.has_pages) {
    return null;
  }

  const owner = repo.full_name.split("/")[0].toLowerCase();
  const host = `${owner}.github.io`;
  return repo.name.toLowerCase() === host
    ? `https://${host}/`
    : `https://${host}/${encodeURIComponent(repo.name)}/`;
}

export function getRepoThumbnails(repo: GitHubRepo): RepoThumbnailSource[] {
  const sources: RepoThumbnailSource[] = [];
  const website = toPublicUrl(repo.homepage) ?? getPagesUrl(repo);

  if (website) {
    sources.push({
      kind: "website",
      src: `https://s.wordpress.com/mshots/v1/${encodeURIComponent(website)}?w=640&h=400`,
    });
  }

  if (!repo.private) {
    const path = repo.full_name.split("/").map(encodeURIComponent).join("/");
    sources.push({
      kind: "github",
      src: `https://opengraph.githubassets.com/1/${path}`,
    });
  }

  return sources;
}
