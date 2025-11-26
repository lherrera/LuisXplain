export interface SearchSource {
  title: string;
  uri: string;
}

export interface RelevanceAnalysis {
  matchScore: number;
  explanation: string;
  snippet: string;
  tags: string[];
}

export interface SearchResultItem extends SearchSource {
  id: string;
  analysis: RelevanceAnalysis | null;
  // Used for UI state
  isExplaining?: boolean; 
}

export interface SearchResponse {
  intent: string;
  summary: string;
  sources: SearchSource[];
}
