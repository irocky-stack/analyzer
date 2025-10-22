
import { GoogleGenAI, Type } from "@google/genai";
import type { RepoAnalysis, RepoData } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// FIX: Update schema to include cliCommands and projectPreview for a more detailed analysis.
const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A concise summary of the project's purpose and what it does, based on all available information.",
    },
    features: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of key features or functionalities of the project.",
    },
    techStack: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of the main technologies, frameworks, and languages used, inferred from the file structure and dependency files.",
    },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of three actionable suggestions to improve the repository, considering code structure, documentation, and the README.",
    },
    cliCommands: {
      type: Type.OBJECT,
      description: "The CLI commands to install dependencies and run the project.",
      properties: {
        install: {
          type: Type.STRING,
          description: "The command to install dependencies (e.g., 'npm install').",
        },
        run: {
          type: Type.STRING,
          description: "The command to run the project for development (e.g., 'npm run dev').",
        }
      },
      required: ['install', 'run']
    },
    projectPreview: {
      type: Type.STRING,
      description: "A short description of what a user should see or be able to do when they run the project, to help them verify it's working correctly.",
    }
  },
  required: ["summary", "features", "techStack", "suggestions", "cliCommands", "projectPreview"],
};

export const analyzeRepo = async (repoData: RepoData): Promise<RepoAnalysis> => {
  const fileListSnippet = repoData.fileList.length > 150 
    ? repoData.fileList.slice(0, 150).join('\n') + `\n... and ${repoData.fileList.length - 150} more files.`
    : repoData.fileList.join('\n');

  // FIX: Update prompt to ask for CLI commands and project preview information.
  const prompt = `
Analyze the following GitHub repository based on its README, file structure, and a key dependency file.

**README Content:**
---
${repoData.readmeContent || "No README.md file found."}
---

**File Structure (${repoData.fileList.length} files total):**
---
${fileListSnippet}
---

${repoData.dependencyFile ? `
**Dependency File (${repoData.dependencyFile.path}):**
---
${repoData.dependencyFile.content}
---
` : ''}

Based on all the provided information, generate a comprehensive analysis.
Also, determine the most likely CLI commands to install dependencies and run the project, and provide a brief description of what to expect when the project is running (project preview).
Return the entire analysis in the requested JSON format.
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const jsonText = response.text.trim();
    const analysisResult: RepoAnalysis = JSON.parse(jsonText);
    return analysisResult;

  } catch (error) {
    console.error("Error analyzing with Gemini:", error);
    throw new Error("Failed to get analysis from Gemini. The model may have returned an invalid response.");
  }
};
