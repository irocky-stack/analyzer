
// FIX: Replace component with the correct version that includes tabs for different analysis views.
import React from 'react';
// FIX: Import both RepoAnalysis and RepoData types.
import type { RepoAnalysis, RepoData } from '../types';
import { SummaryIcon, FeaturesIcon, TechStackIcon, SuggestionsIcon, CodeIcon, CliIcon } from './icons/CardIcons';

interface AnalysisDisplayProps {
  analysis: RepoAnalysis;
  repoData: RepoData | null;
}

const AnalysisSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, icon, children, className = '' }) => (
    <div className={`bg-white dark:bg-gray-800/50 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg transition-shadow duration-300 hover:shadow-blue-500/10 dark:hover:shadow-blue-500/20 ${className}`}>
        <div className="flex items-center mb-4">
            {icon}
            <h3 className="ml-3 text-xl font-bold text-blue-600 dark:text-blue-300">{title}</h3>
        </div>
        <div className="text-gray-600 dark:text-gray-300 space-y-2">{children}</div>
    </div>
);

const CodeViewer: React.FC<{ filePath: string; content: string }> = ({ filePath, content }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="flex justify-between items-center px-4 py-2 bg-gray-200 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700">
        <p className="text-sm font-mono text-gray-600 dark:text-gray-400">{filePath}</p>
        <button
          onClick={handleCopy}
          className="px-3 py-1 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-300 dark:bg-gray-600 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 text-sm overflow-x-auto text-gray-800 dark:text-gray-200">
        <code>{content}</code>
      </pre>
    </div>
  );
};


export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, repoData }) => {
  const [activeTab, setActiveTab] = React.useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'code', label: 'Key Code' },
    { id: 'run', label: 'Run & Preview' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-500'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg transition-colors`}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
      
      <div>
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalysisSection title="Project Summary" icon={<SummaryIcon />} className="lg:col-span-2">
                <p className="leading-relaxed">{analysis.summary}</p>
            </AnalysisSection>

            <AnalysisSection title="Key Features" icon={<FeaturesIcon />}>
              <ul className="list-disc list-inside space-y-2">
                {analysis.features.map((feature, index) => <li key={index}>{feature}</li>)}
              </ul>
            </AnalysisSection>

            <AnalysisSection title="Tech Stack" icon={<TechStackIcon />}>
              <ul className="list-disc list-inside space-y-2">
                {analysis.techStack.map((tech, index) => <li key={index}>{tech}</li>)}
              </ul>
            </AnalysisSection>
            
            <AnalysisSection title="Suggestions for Improvement" icon={<SuggestionsIcon />} className="lg:col-span-2">
              <ul className="list-disc list-inside space-y-2">
                {analysis.suggestions.map((suggestion, index) => <li key={index}>{suggestion}</li>)}
              </ul>
            </AnalysisSection>
          </div>
        )}

        {activeTab === 'code' && (
           <div className="space-y-6">
             <AnalysisSection title="Key File Analysis" icon={<CodeIcon />}>
                <p>Below is the primary dependency file found in the repository. It's often the best place to understand the project's core libraries and scripts.</p>
                {repoData?.dependencyFile ? (
                    <CodeViewer filePath={repoData.dependencyFile.path} content={repoData.dependencyFile.content} />
                ) : (
                    <p className="text-gray-500 dark:text-gray-400 italic">No primary dependency file (e.g., package.json, requirements.txt) was found for display.</p>
                )}
             </AnalysisSection>
           </div>
        )}
        
        {activeTab === 'run' && (
           <div className="space-y-6">
              <AnalysisSection title="CLI Commands" icon={<CliIcon />}>
                <div>
                    <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">Install Dependencies:</h4>
                    <pre className="p-3 bg-gray-100 dark:bg-gray-900 rounded-md text-gray-800 dark:text-gray-200 font-mono text-sm"><code>{analysis.cliCommands.install}</code></pre>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-2">Run Project:</h4>
                    <pre className="p-3 bg-gray-100 dark:bg-gray-900 rounded-md text-gray-800 dark:text-gray-200 font-mono text-sm"><code>{analysis.cliCommands.run}</code></pre>
                </div>
              </AnalysisSection>
              <AnalysisSection title="Project Preview" icon={<SummaryIcon />}>
                <p>{analysis.projectPreview}</p>
              </AnalysisSection>
           </div>
        )}
      </div>
    </div>
  );
};
