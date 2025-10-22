
// FIX: Define and export RepoAnalysis and RepoData interfaces.
export interface RepoAnalysis {
  summary: string;
  features: string[];
  techStack: string[];
  suggestions: string[];
  cliCommands: {
    install: string;
    run: string;
  };
  projectPreview: string;
}

export interface RepoData {
  readmeContent: string | null;
  fileList: string[];
  dependencyFile: { path: string; content: string } | null;
}
