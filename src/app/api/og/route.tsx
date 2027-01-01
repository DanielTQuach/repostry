import { ImageResponse } from "next/og";

import {
  getPublicGitHubUser,
  listPublicRepos,
} from "@/lib/github-public";
import type { GitHubRepo } from "@/lib/github";
import { parsePerRow } from "@/lib/share";

const WIDTH = 1200;
const HEIGHT = 630;
const PADDING = 40;
const GAP = 16;
const PREVIEW_ROWS = 2;

function previewRepos(repos: GitHubRepo[], perRow: number) {
  const deployed = repos.filter((repo) => repo.deployed);
  const source = deployed.length > 0 ? deployed : repos;
  return source.slice(0, perRow * PREVIEW_ROWS);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const username = url.searchParams.get("username") ?? "";
  const perRow = parsePerRow(url.searchParams.get("perRow")) ?? 4;
  const user = await getPublicGitHubUser(username);

  if (!user) {
    return new Response("Not found", { status: 404 });
  }

  let repos: GitHubRepo[] = [];
  try {
    repos = previewRepos(await listPublicRepos(user.login), perRow);
  } catch {
    repos = [];
  }

  const cardWidth =
    (WIDTH - PADDING * 2 - GAP * (perRow - 1)) / perRow;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#09090b",
          color: "#fafafa",
          padding: PADDING,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginBottom: 24,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 22, color: "#a1a1aa" }}>
              repostry
            </div>
            <div style={{ display: "flex", fontSize: 42, fontWeight: 600 }}>
              {`${user.login}'s repositories`}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#a1a1aa" }}>
            {perRow} per row
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: GAP,
          }}
        >
          {repos.length === 0 ? (
            <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa" }}>
              No public repositories to preview.
            </div>
          ) : (
            repos.map((repo) => (
              <div
                key={repo.id}
                style={{
                  width: cardWidth,
                  height: 200,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  border: "1px solid #27272a",
                  borderRadius: 20,
                  padding: 20,
                  backgroundColor: "#18181b",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      fontSize: 26,
                      fontWeight: 600,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {repo.name}
                  </div>
                  <div
                    style={{ display: "flex", fontSize: 18, color: "#a1a1aa" }}
                  >
                    {repo.deployed ? "Deployed" : "Public"}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 18,
                    color: "#a1a1aa",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {repo.description ?? repo.language ?? "Public repository"}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT },
  );
}
