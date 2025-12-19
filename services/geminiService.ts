import { GoogleGenAI } from "@google/genai";
import { AnalysisType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const PROMPTS: Record<AnalysisType, string> = {
  [AnalysisType.REFACTOR]: "You are a senior software engineer. Refactor the following code for better performance, readability, and best practices. Explain your changes.",
  [AnalysisType.EXPLAIN]: "You are a helpful coding tutor. Explain strictly what the following code does, line by line or section by section, in simple terms.",
  [AnalysisType.FIND_BUGS]: "You are a QA automation expert. Analyze the following code specifically for potential bugs, edge cases, and security vulnerabilities.",
  [AnalysisType.ADD_TYPES]: "You are a TypeScript expert. Rewrite the following code to include strong TypeScript typing, interfaces, and remove any 'any' types.",
  [AnalysisType.CONVERT_TO_PHP]: "You are a LAMP stack expert (Linux, Apache, MySQL, PHP). The user has provided a codebase, which may be a React/TypeScript (TSX) application, a generic HTML site, or existing PHP code.\n\nYOUR TASK: Convert the provided codebase into a native PHP application that runs on a standard shared hosting environment (cPanel) WITHOUT Node.js/NPM.\n\nCONVERSION RULES:\n1. IF INPUT IS REACT/TSX: You must REWRITE the React components into standard HTML/PHP templates and Vanilla JavaScript (or jQuery) logic. Do NOT output .tsx or .jsx files. Convert client-side routing to standard PHP links. Convert 'useState' logic to simple JS or PHP form handling.\n2. IF INPUT IS HTML/JS: Wrap it efficiently in PHP includes (header.php, footer.php).\n3. DATABASE: If the app implies data storage (even if currently using local state), generate a `database.sql` file (CREATE TABLE) and a `db.php` connection file (PDO).\n4. FILE STRUCTURE: Generate a complete file structure (index.php, style.css, script.js, etc.) ready for upload.\n\nCRITICAL OUTPUT FORMAT:\nFor EACH file you generate, you MUST use a standard Markdown code block, and the FIRST line of the code block MUST be a comment specifying the filename in this exact format: `filename: <name>`.\n\nExamples:\n\n```php\n// filename: index.php\n<?php include 'db.php'; ?>\n<html>...</html>\n```\n\n```sql\n-- filename: database.sql\nCREATE TABLE users ...;\n```\n\n```javascript\n// filename: script.js\ndocument.getElementById('btn').addEventListener('click', ...);\n```"
};

export const analyzeCode = async (code: string, type: AnalysisType): Promise<string> => {
  if (!code.trim()) return "Please enter some code to analyze.";

  try {
    const model = "gemini-3-pro-preview"; // Using the best model for reasoning and code tasks
    const systemInstruction = "Return the response in Markdown format. Use syntax highlighting for code blocks.";
    
    const response = await ai.models.generateContent({
      model: model,
      contents: `${PROMPTS[type]}\n\nCode Input:\n\`\`\`\n${code}\n\`\`\``,
      config: {
        systemInstruction: systemInstruction,
        thinkingConfig: { thinkingBudget: 4096 }, // High budget for complex React-to-PHP conversion logic
      }
    });

    return response.text || "No response generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Error analyzing code: ${error instanceof Error ? error.message : "Unknown error"}`;
  }
};