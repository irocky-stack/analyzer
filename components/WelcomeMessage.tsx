import React from 'react';

export const WelcomeMessage: React.FC = () => {
  return (
    <div className="text-center p-8 bg-gray-100 dark:bg-gray-700/50 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Welcome!</h2>
      <p className="text-gray-600 dark:text-gray-400">
        Enter a public GitHub repository URL above to get an AI-powered analysis of its code, structure, and README file.
      </p>
    </div>
  );
};
