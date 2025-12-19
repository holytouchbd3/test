export enum AnalysisType {
  REFACTOR = 'REFACTOR',
  EXPLAIN = 'EXPLAIN',
  FIND_BUGS = 'FIND_BUGS',
  ADD_TYPES = 'ADD_TYPES',
  CONVERT_TO_PHP = 'CONVERT_TO_PHP'
}

export interface AnalysisResult {
  markdown: string;
  timestamp: number;
}

export interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  isLoading: boolean;
}

export interface AnalysisViewProps {
  result: AnalysisResult | null;
  isLoading: boolean;
}
