import axios from "axios";
import type { RepoMeta, TreeNode } from "@/types";

const API = "https://api.github.com";

const IGNORE_DIRS = new Set([
  "node_modules", ".git", "dist", "build", "target", "out",
  "coverage", ".next", "vendor", "logs", ".nyc_output",
  ".turbo", ".cache", "tmp", "temp", "__pycache__", ".idea",
  ".vscode", "bower_components",
]);

const IGNORE_EXTS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".svg", ".mp4", ".zip",
  ".exe", ".bin", ".lock", ".webp", ".ico", ".bmp", ".tiff",
  ".woff", ".woff2", ".ttf", ".eot", ".pdf", ".tar", ".gz",
]);

const IMPORTANT_FILES = new Set([
  "package.json", "requirements.txt", "pom.xml", "build.gradle",
  "Dockerfile", "docker-compose.yml", "docker-compose.yaml",
  "tsconfig.json", "vite.config.ts", "vite.config.js",
  "next.config.js", "next.config.mjs", "angular.json",
  "pyproject.toml", "setup.py", "Cargo.toml", "go.mod",
  "composer.json", "Gemfile", "yarn.lock", "pnpm-lock.yaml",
  "package-lock.json", "Pipfile", "poetry.lock", ".env.example",
  "tailwind.config.js", "tailwind.config.ts", "README.md",
  "README.rst", "README", "LICENSE", "CONTRIBUTING.md",
]);

export interface ParsedRepo {
  owner: string;
  repo: string;
}

export function parseGitHubUrl(url: string): ParsedRepo | null {
  const cleaned = url.trim().replace(/\/+$/, "").replace(/^git\+/, "");
  // Match: github.com/owner/repo or git@github.com:owner/repo.git
  const m1 = cleaned.match(/github\.com[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?$/);
  if (m1) return { owner: m1[1], repo: m1[2] };
  // Match: owner/repo shorthand
  const m2 = cleaned.match(/^([\w.-]+)\/([\w.-]+)$/);
  if (m2) return { owner: m2[1], repo: m2[2] };
  return null;
}

export function isValidGitHubUrl(url: string): boolean {
  return parseGitHubUrl(url) !== null;
}

function shouldKeep(node: { name: string; type: string; path: string }): boolean {
  if (node.type === "dir") return !IGNORE_DIRS.has(node.name);
  const ext = node.name.includes(".") ? node.name.slice(node.name.lastIndexOf(".")) : "";
  if (ext && IGNORE_EXTS.has(ext.toLowerCase())) return false;
  if (IGNORE_DIRS.has(node.name)) return false;
  return true;
}

export async function fetchRepoMeta(owner: string, repo: string): Promise<RepoMeta> {
  const { data } = await axios.get(`${API}/repos/${owner}/${repo}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  return {
    owner,
    repo,
    fullName: data.full_name,
    description: data.description,
    stars: data.stargazers_count,
    forks: data.forks_count,
    watchers: data.watchers_count,
    language: data.language,
    topics: data.topics ?? [],
    license: data.license?.spdx_id ?? null,
    defaultBranch: data.default_branch ?? "main",
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    homepage: data.homepage,
    openIssues: data.open_issues_count,
    size: data.size,
    avatarUrl: data.owner?.avatar_url ?? "",
  };
}

export async function fetchRepoTree(owner: string, repo: string, branch: string): Promise<TreeNode[]> {
  // Try recursive tree first (single request)
  try {
    const { data } = await axios.get(
      `${API}/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    const tree: TreeNode[] = (data.tree ?? []).map((n: any) => ({
      name: n.path.split("/").pop() ?? n.path,
      path: n.path,
      type: n.type === "tree" ? "dir" : "file",
      size: n.size,
    }));
    // Filter ignored entries and their children
    const filtered = filterTree(tree);
    // Cap to keep payload reasonable
    return filtered.slice(0, 2500);
  } catch {
    // Fallback: fetch root contents only
    return fetchContents(owner, repo, "");
  }
}

function filterTree(flat: TreeNode[]): TreeNode[] {
  const kept = flat.filter((n) => shouldKeep(n));
  // Build nested structure
  const root: TreeNode[] = [];
  const map = new Map<string, TreeNode>();
  for (const node of kept) {
    map.set(node.path, node);
    node.children = [];
  }
  for (const node of kept) {
    const parentPath = node.path.includes("/") ? node.path.slice(0, node.path.lastIndexOf("/")) : "";
    if (parentPath === "") {
      root.push(node);
    } else {
      const parent = map.get(parentPath);
      if (parent) parent.children!.push(node);
    }
  }
  // Sort: dirs first, then files, alphabetical
  const sortFn = (a: TreeNode, b: TreeNode) => {
    if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
    return a.name.localeCompare(b.name);
  };
  const walk = (nodes: TreeNode[]) => {
    nodes.sort(sortFn);
    for (const n of nodes) if (n.children) walk(n.children);
  };
  walk(root);
  return root;
}

async function fetchContents(owner: string, repo: string, path: string): Promise<TreeNode[]> {
  const { data } = await axios.get(`${API}/repos/${owner}/${repo}/contents/${path}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  const items: any[] = Array.isArray(data) ? data : [data];
  const nodes: TreeNode[] = [];
  for (const item of items) {
    const node: TreeNode = {
      name: item.name,
      path: item.path,
      type: item.type === "dir" ? "dir" : "file",
      size: item.size,
    };
    if (!shouldKeep(node)) continue;
    if (node.type === "dir" && path.split("/").length < 3) {
      try {
        node.children = await fetchContents(owner, repo, item.path);
      } catch {
        node.children = [];
      }
    }
    nodes.push(node);
  }
  nodes.sort((a, b) => (a.type !== b.type ? (a.type === "dir" ? -1 : 1) : a.name.localeCompare(b.name)));
  return nodes;
}

export async function fetchReadme(owner: string, repo: string): Promise<string> {
  try {
    const { data } = await axios.get(`${API}/repos/${owner}/${repo}/readme`, {
      headers: { Accept: "application/vnd.github.raw" },
    });
    return typeof data === "string" ? data.slice(0, 12000) : "";
  } catch {
    return "";
  }
}

export async function fetchImportantFiles(
  owner: string,
  repo: string,
  branch: string,
  tree: TreeNode[]
): Promise<Record<string, string>> {
  // Build a set of file paths that actually exist in the repo (top-level + one level deep)
  const existing = new Set<string>();
  const collect = (nodes: TreeNode[], depth: number) => {
    for (const n of nodes) {
      if (n.type === "file") {
        existing.add(n.path);
      } else if (n.children && depth < 2) {
        collect(n.children, depth + 1);
      }
    }
  };
  collect(tree, 0);

  const candidates = [
    "package.json", "requirements.txt", "Pipfile", "pyproject.toml",
    "pom.xml", "build.gradle", "Dockerfile", "docker-compose.yml",
    "docker-compose.yaml", "tsconfig.json", "vite.config.ts", "vite.config.js",
    "next.config.js", "next.config.mjs", "angular.json", "go.mod",
    "Cargo.toml", "composer.json", "Gemfile", "setup.py",
    "tailwind.config.js", "tailwind.config.ts",
  ].filter((f) => existing.has(f));

  const found: Record<string, string> = {};
  if (candidates.length === 0) return found;

  const results = await Promise.allSettled(
    candidates.map((f) =>
      axios
        .get(`${API}/repos/${owner}/${repo}/contents/${f}?ref=${branch}`, {
          headers: { Accept: "application/vnd.github.raw" },
        })
        .then((r) => ({ file: f, body: typeof r.data === "string" ? r.data : JSON.stringify(r.data) }))
    )
  );
  for (const r of results) {
    if (r.status === "fulfilled" && r.value.body) {
      found[r.value.file] = r.value.body.slice(0, 20000);
    }
  }
  return found;
}

export function isImportantFile(name: string): boolean {
  return IMPORTANT_FILES.has(name);
}
