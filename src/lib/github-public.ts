import type { GitHubRepo } from "@/lib/github";

export type PublicGitHubUser = {
  login: string;
  name: string | null;
};

const GITHUB_API = "https://api.github.com";
const PER_PAGE = 100;

function githubHeaders() {
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "repostry",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function githubPublicFetch<T>(path: string): Promise<T | null> {
  const response = await fetch(`${GITHUB_API}${path}`, {
    headers: githubHeaders(),
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`GitHub API request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

function hasWebsite(repo: { homepage: string | null; has_pages: boolean }) {
  return Boolean(repo.homepage?.trim()) || repo.has_pages;
}

export function isGitHubUsername(value: string) {
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(value);
}

export async function getPublicGitHubUser(
  username: string,
): Promise<PublicGitHubUser | null> {
  if (!isGitHubUsername(username)) {
    return null;
  }

  const user = await githubPublicFetch<PublicGitHubUser>(
    `/users/${encodeURIComponent(username)}`,
  );
  if (!user) {
    return null;
  }

  return { login: user.login, name: user.name ?? null };
}

export async function listPublicRepos(username: string): Promise<GitHubRepo[]> {
  if (!isGitHubUsername(username)) {
    return [];
  }

  const repos: GitHubRepo[] = [];
  let page = 1;

  while (true) {
    const batch = await githubPublicFetch<GitHubRepo[]>(
      `/users/${encodeURIComponent(username)}/repos?type=owner&per_page=${PER_PAGE}&page=${page}&sort=updated`,
    );

    if (!batch) {
      return [];
    }

    repos.push(
      ...batch
        .filter((repo) => repo.private === false)
        .map((repo) => {
          const homepage = repo.homepage ?? null;
          const hasPages = repo.has_pages ?? false;
          return {
            id: repo.id,
            name: repo.name,
            full_name: repo.full_name,
            private: false,
            description: repo.description,
            language: repo.language,
            updated_at: repo.updated_at,
            html_url: repo.html_url,
            homepage,
            has_pages: hasPages,
            deployed: hasWebsite({ homepage, has_pages: hasPages }),
          };
        }),
    );

    if (batch.length < PER_PAGE) {
      break;
    }

    page += 1;
  }

  return repos;
}
