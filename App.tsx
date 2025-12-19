import React, { useState } from 'react';
import { Header } from './components/Header';
import { CodeEditor } from './components/CodeEditor';
import { AnalysisView } from './components/AnalysisView';
import { AnalysisType, AnalysisResult } from './types';
import { analyzeCode } from './services/geminiService';
import { Play, Search, Bug, FileType2, AlertCircle, Server } from 'lucide-react';

export default function App() {
  const [code, setCode] = useState<string>('// Paste your code here to begin\n\nfunction example(x) {\n  return x * 2;\n}');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = async (type: AnalysisType) => {
    if (!code.trim()) {
      setError("Please enter some code first.");
      setTimeout(() => setError(null), 3000);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const markdown = await analyzeCode(code, type);
      setResult({
        markdown,
        timestamp: Date.now()
      });
    } catch (err) {
      setError("Failed to analyze code. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans selection:bg-blue-500/30">
      <Header />

      <main className="flex-grow p-4 md:p-6 lg:p-8 max-w-[1920px] mx-auto w-full flex flex-col lg:flex-row gap-6">
        
        {/* Left Column: Input */}
        <div className="w-full lg:w-1/2 flex flex-col gap-4">
          <div className="flex-grow min-h-[500px]">
             <CodeEditor code={code} onChange={setCode} isLoading={isLoading} />
          </div>
          
          {/* Action Bar */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <button
              onClick={() => handleAnalysis(AnalysisType.REFACTOR)}
              disabled={isLoading}
              className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-3 rounded-xl font-medium transition-all transform active:scale-95 shadow-lg shadow-blue-900/20"
            >
              <Play className="w-4 h-4" />
              <span>Refactor</span>
            </button>
            <button
              onClick={() => handleAnalysis(AnalysisType.EXPLAIN)}
              disabled={isLoading}
              className="flex items-center justify-center space-x-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-200 px-4 py-3 rounded-xl font-medium transition-all transform active:scale-95 border border-gray-700"
            >
              <Search className="w-4 h-4" />
              <span>Explain</span>
            </button>
            <button
              onClick={() => handleAnalysis(AnalysisType.FIND_BUGS)}
              disabled={isLoading}
              className="flex items-center justify-center space-x-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-200 px-4 py-3 rounded-xl font-medium transition-all transform active:scale-95 border border-gray-700"
            >
              <Bug className="w-4 h-4" />
              <span>Find Bugs</span>
            </button>
            <button
              onClick={() => handleAnalysis(AnalysisType.ADD_TYPES)}
              disabled={isLoading}
              className="flex items-center justify-center space-x-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-200 px-4 py-3 rounded-xl font-medium transition-all transform active:scale-95 border border-gray-700"
            >
              <FileType2 className="w-4 h-4" />
              <span>TypeScript</span>
            </button>
            <button
              onClick={() => handleAnalysis(AnalysisType.CONVERT_TO_PHP)}
              disabled={isLoading}
              className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-3 rounded-xl font-medium transition-all transform active:scale-95 shadow-lg shadow-indigo-900/20 col-span-2 md:col-span-1 lg:col-span-1"
            >
              <Server className="w-4 h-4" />
              <span>To PHP</span>
            </button>
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-800 text-red-200 px-4 py-3 rounded-xl flex items-center space-x-2 animate-pulse">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right Column: Output */}
        <div className="w-full lg:w-1/2 min-h-[500px]">
          <AnalysisView result={result} isLoading={isLoading} />
        </div>
      </main>
    </div>
  );
}