import React from 'react';
import { Terminal, Cpu } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-gray-800 bg-gray-950/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-600/10 rounded-lg">
            <Terminal className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Gemini Refactor Pro</h1>
            <p className="text-xs text-gray-400">AI-Powered Code Assistant</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-400 bg-gray-900 px-3 py-1.5 rounded-full border border-gray-800">
          <Cpu className="w-4 h-4 text-emerald-400" />
          <span>Model: gemini-3-pro-preview</span>
        </div>
      </div>
    </header>
  );
};