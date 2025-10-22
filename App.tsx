
import React, { useState, useCallback, useEffect } from 'react';
// FIX: Import RepoData type.
import type { RepoAnalysis, RepoData } from './types';
import { fetchRepoStructureAndKeyFiles } from './services/githubService';
import { analyzeRepo } from './services/geminiService';
import { GithubIcon } from './components/icons/GithubIcon';
import { RepoInput } from './components/RepoInput';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { WelcomeMessage } from './components/WelcomeMessage';
import { ThemeToggle } from './components/ThemeToggle';

const App: React.FC = () => {
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  // FIX: Add state to hold repository data.
  const [repoData, setRepoData] = useState<RepoData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  }, []);

  const handleAnalyze = useCallback(async (repoUrl: string) => {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    // FIX: Clear previous repository data on new analysis.
    setRepoData(null);

    try {
      // FIX: Store fetched repo data to pass to components.
      const fetchedRepoData = await fetchRepoStructureAndKeyFiles(repoUrl);
      setRepoData(fetchedRepoData);
      const result = await analyzeRepo(fetchedRepoData);
      setAnalysis(result);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 transition-colors duration-300">
      <div className="w-full max-w-4xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <GithubIcon className="h-12 w-12 text-gray-900 dark:text-white" />
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
              GitHub Repo Analyzer
            </h1>
          </div>
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
        </header>

        <main className="bg-gray-50 dark:bg-gray-800 rounded-2xl shadow-2xl p-6 sm:p-8">
          <RepoInput onAnalyze={handleAnalyze} isLoading={isLoading} />
          
          <div className="mt-8">
            {isLoading && <LoadingSpinner />}
            {error && <ErrorMessage message={error} />}
            {/* FIX: Pass repoData to the AnalysisDisplay component. */}
            {analysis && repoData && <AnalysisDisplay analysis={analysis} repoData={repoData} />}
            {!isLoading && !error && !analysis && <WelcomeMessage />}
          </div>
        </main>
        
        <footer className="text-center mt-8 text-gray-500 dark:text-gray-400 text-sm">
          <p>Powered by Gemini and the GitHub API</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
