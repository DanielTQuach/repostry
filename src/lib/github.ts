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
};

type GitHubUser = {
  login: string;
};

const GITHUB_API = "https://api.github.com";
const PER_PAGE = 100;

async function getGitHubAccessToken() {
  const { accessToken } = await auth.api.getAccessToken({
    body: { useAccountCookie: true },
    headers: await headers(),
  });

  return accessToken;
}

async function githubFetch<T>(path: string, accessToken: string): Promise<T> {
  const response = await fetch(`${GITHUB_API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "User-Agent": "repostry",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`GitHub API request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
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
      ...batch.map((repo) => ({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        private: repo.private,
        description: repo.description,
        language: repo.language,
        updated_at: repo.updated_at,
        html_url: repo.html_url,
        homepage: repo.homepage ?? null,
        has_pages: repo.has_pages ?? false,
      })),
    );

    if (batch.length < PER_PAGE) {
      break;
    }

    page += 1;
  }

  return repos;
}
