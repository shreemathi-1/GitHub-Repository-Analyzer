export interface User {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
}

export interface RepoMeta {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  stars: number;
  forks: number;
  watchers: number;
  language: string | null;
  topics: string[];
  license: string | null;
  defaultBranch: string;
  createdAt: string;
  updatedAt: string;
  homepage: string | null;
  openIssues: number;
  size: number;
  avatarUrl: string;
}

export interface TreeNode {
  name: string;
  path: string;
  type: "file" | "dir";
  size?: number;
  children?: TreeNode[];
  content?: string;
}

export type TechCategory =
  | "frontend"
  | "backend"
  | "database"
  | "infrastructure"
  | "language"
  | "tooling"
  | "styling"
  | "testing";

export interface TechItem {
  name: string;
  category: TechCategory;
  detectedFrom: string;
}

export interface FolderDescription {
  path: string;
  description: string;
}

export interface FileDescription {
  path: string;
  description: string;
}

export interface KeyStatement {
  label: string;
  value: string;
  tone: "info" | "positive" | "neutral" | "warning";
}

export interface AnalysisResult {
  repo: RepoMeta;
  tree: TreeNode[];
  technologies: TechItem[];
  summary: string;
  purpose: string;
  architecture: string;
  keyStatements: KeyStatement[];
  folders: FolderDescription[];
  files: FileDescription[];
  analyzedAt: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface RecentAnalysis {
  fullName: string;
  description: string | null;
  language: string | null;
  stars: number;
  analyzedAt: number;
}
