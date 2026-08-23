import { fetchImportantFiles, fetchReadme, fetchRepoMeta, fetchRepoTree, parseGitHubUrl } from "./github";
import { analyzeRepo, detectTechnologies } from "./analyzer";
import type { AnalysisResult } from "@/types";

export async function analyzeRepository(repoUrl: string): Promise<AnalysisResult> {
  const parsed = parseGitHubUrl(repoUrl);
  if (!parsed) {
    throw new Error("Invalid GitHub repository URL. Example: https://github.com/facebook/react");
  }
  const { owner, repo } = parsed;

  const meta = await fetchRepoMeta(owner, repo);
  const [tree, readme] = await Promise.all([
    fetchRepoTree(owner, repo, meta.defaultBranch),
    fetchReadme(owner, repo),
  ]);
  const files = await fetchImportantFiles(owner, repo, meta.defaultBranch, tree);

  const techs = detectTechnologies(files, meta);
  const result = analyzeRepo(meta, tree, readme, files, techs);
  return result;
}

export { parseGitHubUrl, isValidGitHubUrl } from "./github";
