import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { AnalysisViewProps } from '../types';
import { Sparkles, Copy, Check, Download, Package } from 'lucide-react';
import JSZip from 'jszip';

export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, isLoading }) => {
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const handleCopy = () => {
    if (result?.markdown) {
      navigator.clipboard.writeText(result.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadZip = async () => {
    if (!result?.markdown) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      const markdown = result.markdown;
      
      // Improved Regex to find code blocks. 
      // Matches ```lang [newline] content ``` 
      // Made the language tag and newline matching more robust to handle random spaces
      const codeBlockRegex = /```(?:[\w\-\.]+)?\s*\n([\s\S]*?)```/g;
      
      let match;
      let filesFound = 0;

      while ((match = codeBlockRegex.exec(markdown)) !== null) {
        const content = match[1];
        const lines = content.split('\n');
        
        // Check first line for filename comment
        // Supports: // filename: x, # filename: x, -- filename: x, /* filename: x */, <!-- filename: x -->
        const firstLine = lines[0].trim();
        const filenameMatch = firstLine.match(/^(?:\/\/|#|--|<!--|\/\*)\s*filename:\s*([^\s]+?)(?:\s*-->|\s*\*\/)?$/i);

        if (filenameMatch) {
          const filename = filenameMatch[1];
          // Remove the filename comment line from the content
          const fileContent = lines.slice(1).join('\n');
          zip.file(filename, fileContent);
          filesFound++;
        }
      }

      if (filesFound === 0) {
        // Fallback: If no structured files found, save entire markdown as README
        zip.file("analysis_result.md", markdown);
      } else {
        // Also add the full explanation as a README
        zip.file("README_AI.md", markdown);
      }

      const blob = await zip.generateAsync({ type: "blob" });
      
      // Trigger download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `project-files-${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (error) {
      console.error("Error creating zip:", error);
      alert("Failed to create ZIP file.");
    } finally {
      setIsZipping(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-2xl items-center justify-center p-8 text-center space-y-4">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
          </div>
        </div>
        <div>
          <h3 className="text-lg font-medium text-white">Analyzing Code...</h3>
          <p className="text-gray-400 text-sm mt-1">Gemini is thinking about improvements.</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col h-full bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-2xl items-center justify-center p-8 text-center text-gray-500 border-dashed">
        <Sparkles className="w-12 h-12 mb-4 opacity-20" />
        <p>Run an analysis to see the output here.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-800/50 border-b border-gray-700">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span className="text-sm font-medium text-gray-200">Gemini Analysis</span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="flex items-center space-x-1.5 px-2 py-1 text-xs font-medium text-indigo-400 hover:text-white hover:bg-indigo-500/20 rounded-lg transition-colors border border-indigo-900/50"
            title="Download extracted files as ZIP"
          >
            {isZipping ? <Package className="w-3.5 h-3.5 animate-bounce" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isZipping ? 'Zipping...' : 'Download ZIP'}</span>
          </button>
          <div className="w-px h-4 bg-gray-700 mx-1"></div>
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-2 py-1 text-xs font-medium text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
      <div className="flex-grow overflow-auto p-6 bg-gray-900/50">
        <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-gray-950 prose-pre:border prose-pre:border-gray-800">
          <ReactMarkdown>{result.markdown}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
};