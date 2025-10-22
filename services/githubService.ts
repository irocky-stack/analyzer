
import type { RepoData } from '../types';

const GITHUB_API_BASE = 'https://api.github.com';

const DEPENDENCY_FILES = [
  'package.json',
  'requirements.txt',
  'pom.xml',
  'build.gradle',
  'Gemfile',
  'Cargo.toml',
  'go.mod',
  'composer.json',
];

const parseRepoUrl = (url: string): { owner: string; repo: string } => {
    const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) {
        throw new Error("Invalid GitHub repository URL. Please use the format https://github.com/owner/repo");
    }
    return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
};

export const fetchRepoStructureAndKeyFiles = async (repoUrl: string): Promise<RepoData> => {
    const { owner, repo } = parseRepoUrl(repoUrl);

    // 1. Get repo metadata to find the default branch
    const repoMetaResponse = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}`);
    if (!repoMetaResponse.ok) {
        if (repoMetaResponse.status === 404) {
            throw new Error(`Repository not found. Please check the URL.`);
        }
        throw new Error(`Failed to fetch repository metadata. Status: ${repoMetaResponse.status}`);
    }
    const repoMeta = await repoMetaResponse.json();
    const defaultBranch = repoMeta.default_branch;

    // 2. Get the file tree
    const treeResponse = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`);
    if (!treeResponse.ok) {
        throw new Error(`Failed to fetch repository file tree. Status: ${treeResponse.status}`);
    }
    const treeData = await treeResponse.json();
    if (treeData.truncated) {
        console.warn("File tree is truncated as it exceeds the maximum size. Analysis may be based on partial data.");
    }
    const fileList: string[] = treeData.tree
        .filter((node: { type: string }) => node.type === 'blob')
        .map((node: { path: string }) => node.path);

    // 3. Find and fetch README
    const readmePath = fileList.find((path) => path.toLowerCase() === 'readme.md');
    let readmeContent: string | null = null;
    if (readmePath) {
        const readmeUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${readmePath}`;
        try {
            const readmeResponse = await fetch(readmeUrl);
            if (readmeResponse.ok) {
                readmeContent = await readmeResponse.text();
            }
        } catch (e) {
            console.warn("Could not fetch README content.", e);
        }
    }

    // 4. Find and fetch a dependency file
    const dependencyFilePath = fileList.find((path) => DEPENDENCY_FILES.includes(path.split('/').pop()!));
    let dependencyFile: { path: string; content: string } | null = null;
    if (dependencyFilePath) {
        const fileContentUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${dependencyFilePath}`;
        try {
            const fileContentResponse = await fetch(fileContentUrl);
            if (fileContentResponse.ok) {
                dependencyFile = {
                    path: dependencyFilePath,
                    content: await fileContentResponse.text(),
                };
            }
        } catch (e) {
            console.warn(`Could not fetch dependency file: ${dependencyFilePath}`, e);
        }
    }
    
    return { readmeContent, fileList, dependencyFile };
};
