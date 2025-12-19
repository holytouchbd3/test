import React, { useRef, useState } from 'react';
import { CodeEditorProps } from '../types';
import { FileCode, Trash2, Upload, Loader2 } from 'lucide-react';
import JSZip from 'jszip';

export const CodeEditor: React.FC<CodeEditorProps> = ({ code, onChange, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUnzipping, setIsUnzipping] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value immediately so same file can be selected again
    const input = e.target;

    if (file.name.endsWith('.zip') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed') {
      try {
        setIsUnzipping(true);
        const zip = new JSZip();
        const zipContent = await zip.loadAsync(file);
        let combinedCode = '';
        
        // Expanded list of allowed extensions to extract
        const validExtensions = [
          // Web Languages
          '.js', '.jsx', '.ts', '.tsx', '.html', '.htm', '.css', '.scss', '.sass', '.less', '.json',
          // Backend / App
          '.php', '.py', '.java', '.c', '.cpp', '.h', '.hpp', '.cs', '.rb', '.go', '.rs', '.swift', '.kt', '.dart',
          // Data / Config
          '.sql', '.xml', '.yaml', '.yml', '.toml', '.ini', '.env', '.config', '.conf', '.properties',
          // Text / Docs
          '.txt', '.md', '.markdown', '.csv',
          // Framework specific
          '.vue', '.svelte', '.astro', '.blade.php', '.twig',
          // System
          '.gitignore', '.htaccess', '.dockerignore'
        ];

        // Specific files to always allow even if they don't match typical extension patterns or start with dot
        const allowList = ['.htaccess', '.env', 'dockerfile', 'makefile', 'readme', 'license', 'changelog'];

        // Get all files
        const files = Object.keys(zipContent.files);
        
        // Sort files to keep folder structure somewhat organized in output
        files.sort();

        let fileCount = 0;

        for (const filename of files) {
          const zipEntry = zipContent.files[filename];
          
          // Basic folder and system file filtering
          if (zipEntry.dir) continue;
          
          // Check for node_modules, .git, vendor (standard ignore folders)
          if (filename.includes('node_modules/') || 
              filename.includes('.git/') || 
              filename.includes('__pycache__/') ||
              filename.includes('vendor/') || 
              filename.includes('.idea/') || 
              filename.includes('.vscode/')) {
            continue;
          }

          const lowerName = filename.toLowerCase();
          const baseName = filename.split('/').pop()?.toLowerCase() || '';

          // Logic to determine if we should process this file
          // 1. Is it in the explicit allow list? (e.g. .htaccess)
          const isExplicitlyAllowed = allowList.some(item => baseName === item || baseName.endsWith(item));
          
          // 2. Does it have a valid extension?
          const hasValidExt = validExtensions.some(ext => lowerName.endsWith(ext));

          // 3. Handle hidden files: Skip generic hidden files (starting with .) UNLESS they are explicitly allowed (like .env)
          const isHiddenGeneric = baseName.startsWith('.') && !isExplicitlyAllowed;

          if ((hasValidExt || isExplicitlyAllowed) && !isHiddenGeneric) {
            try {
              const content = await zipEntry.async('string');
              // Avoid adding binary files that might falsely match (checking for null bytes)
              if (content && !content.includes('\0')) {
                combinedCode += `// ==========================================\n`;
                combinedCode += `// File: ${filename}\n`;
                combinedCode += `// ==========================================\n\n`;
                combinedCode += content + `\n\n`;
                fileCount++;
              }
            } catch (readErr) {
              console.warn(`Could not read text from ${filename}`, readErr);
            }
          }
        }

        if (fileCount === 0) {
          alert("No valid code/text files found in the ZIP archive.");
        } else {
          onChange(combinedCode.trim());
        }
      } catch (err) {
        console.error("Failed to unzip file", err);
        alert("Failed to read ZIP file. Please ensure it is a valid archive.");
      } finally {
        setIsUnzipping(false);
        input.value = '';
      }
    } else {
      // Single file handling
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        onChange(content);
      };
      reader.readAsText(file);
      input.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-xl border border-gray-800 overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-800/50 border-b border-gray-700">
        <div className="flex items-center space-x-2">
          <FileCode className="w-4 h-4 text-blue-400" />
          <span className="text-sm font-medium text-gray-200">Input Code</span>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".js,.jsx,.ts,.tsx,.html,.css,.json,.py,.java,.cpp,.c,.h,.cs,.php,.rb,.go,.rs,.swift,.kt,.sql,.txt,.md,.zip,.xml,.yaml,.env,.htaccess"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center space-x-2 p-1.5 px-3 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg transition-colors border border-gray-700"
            title="Import File or ZIP"
            disabled={isLoading || isUnzipping}
          >
            {isUnzipping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span className="text-xs font-medium">{isUnzipping ? 'Reading...' : 'Import File / ZIP'}</span>
          </button>
          <button
            onClick={() => onChange('')}
            className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
            title="Clear Code"
            disabled={isLoading || isUnzipping}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="relative flex-grow">
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          placeholder={isUnzipping ? "Extracting files from ZIP..." : "// Paste your code here or import a file/zip (supports .tsx, .php, .html)..."}
          className="w-full h-full p-4 bg-gray-900 text-gray-100 font-mono text-sm resize-none focus:outline-none focus:ring-0 leading-6 border-none"
          spellCheck={false}
          disabled={isLoading || isUnzipping}
        />
        {isUnzipping && (
          <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-[1px] flex items-center justify-center z-10">
            <div className="bg-gray-800 px-4 py-2 rounded-full shadow-xl flex items-center space-x-2 border border-gray-700">
              <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
              <span className="text-sm text-gray-200">Processing ZIP archive...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};