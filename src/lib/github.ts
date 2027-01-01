import { headers } from "next/headers";

import { auth } from "@/lib/auth";

export type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  description: string | null;
  language: string | null;
  updated_at: string;
  html_url: string;
  homepage: string | null;
  has_pages: boolean;
  deployed: boolean;
};

type GitHubUser = {
  login: string;
};

const GITHUB_API = "https://api.github.com";
const PER_PAGE = 100;
const DEPLOYMENT_CHECK_CONCURRENCY = 8;

async function getGitHubAccessToken() {
  const { accessToken } = await auth.api.getAccessToken({
    body: { useAccountCookie: true },
    headers: await headers(),
  });

  return accessToken;
}

function githubHeaders(accessToken?: string) {
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "repostry",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };
}

async function githubFetch<T>(path: string, accessToken: string): Promise<T> {
  const response = await fetch(`${GITHUB_API}${path}`, {
    headers: githubHeaders(accessToken),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`GitHub API request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

function toGitHubRepo(repo: GitHubRepo, deployed: boolean): GitHubRepo {
  const homepage = repo.homepage ?? null;
  const hasPages = repo.has_pages ?? false;
  return {
    id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    private: repo.private,
    description: repo.description,
    language: repo.language,
    updated_at: repo.updated_at,
    html_url: repo.html_url,
    homepage,
    has_pages: hasPages,
    deployed,
  };
}

function hasWebsite(repo: { homepage: string | null; has_pages: boolean }) {
  return Boolean(repo.homepage?.trim()) || repo.has_pages;
}

async function hasGitHubDeployment(fullName: string, accessToken: string) {
  const path = fullName.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(
    `${GITHUB_API}/repos/${path}/deployments?per_page=1`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessToken}`,
        "User-Agent": "repostry",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    return false;
  }

  const deployments = (await response.json()) as unknown[];
  return deployments.length > 0;
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T) => Promise<R>,
) {
  const results: R[] = new Array(items.length);
  let next = 0;

  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await mapper(items[index]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );
  return results;
}

export async function getGitHubLogin() {
  const accessToken = await getGitHubAccessToken();
  if (!accessToken) {
    return null;
  }

  const user = await githubFetch<GitHubUser>("/user", accessToken);
  return user.login;
}

export async function listOwnedRepos(): Promise<GitHubRepo[]> {
  const accessToken = await getGitHubAccessToken();
  if (!accessToken) {
    throw new Error("GitHub access token is missing. Sign in again.");
  }

  const repos: GitHubRepo[] = [];
  let page = 1;

  while (true) {
    const batch = await githubFetch<GitHubRepo[]>(
      `/user/repos?affiliation=owner&visibility=all&per_page=${PER_PAGE}&page=${page}&sort=updated`,
      accessToken,
    );

    repos.push(
      ...batch.map((repo) =>
        toGitHubRepo(
          repo,
          hasWebsite({
            homepage: repo.homepage ?? null,
            has_pages: repo.has_pages ?? false,
          }),
        ),
      ),
    );

    if (batch.length < PER_PAGE) {
      break;
    }

    page += 1;
  }

  const unchecked = repos.filter((repo) => !repo.deployed);
  const deploymentFlags = await mapWithConcurrency(
    unchecked,
    DEPLOYMENT_CHECK_CONCURRENCY,
    (repo) => hasGitHubDeployment(repo.full_name, accessToken),
  );

  unchecked.forEach((repo, index) => {
    repo.deployed = deploymentFlags[index];
  });

  return repos;
}
