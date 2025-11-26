import React, { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { ResultCard } from './components/ResultCard';
import { IntentCard } from './components/IntentCard';
import { performSearch, explainResultRelevance } from './services/geminiService';
import { SearchResultItem } from './types';
import { Search, Loader2, Info, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  
  // State for search data
  const [searchIntent, setSearchIntent] = useState<string | null>(null);
  const [searchSummary, setSearchSummary] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>("");

  const handleSearch = async (userQuery: string) => {
    setQuery(userQuery);
    setIsSearching(true);
    setError(null);
    setSearchIntent(null);
    setSearchSummary(null);
    setResults([]);

    try {
      setLoadingStep("Searching Google & Analyzing Intent...");
      
      // 1. Perform main search
      const { intent, summary, sources } = await performSearch(userQuery);
      setSearchIntent(intent);
      setSearchSummary(summary);

      setLoadingStep("Evaluating Result Relevance...");

      // 2. Fetch detailed explanations for all sources in parallel
      const analyzedResults = await Promise.all(
        sources.map(async (source, index) => {
          const analysis = await explainResultRelevance(userQuery, source);
          return {
            ...source,
            id: `result-${index}`,
            analysis: analysis,
            isExplaining: false,
          } as SearchResultItem;
        })
      );

      // 3. Sort results by match score (Descending) as requested
      const sortedResults = analyzedResults.sort((a, b) => {
        return (b.analysis?.matchScore || 0) - (a.analysis?.matchScore || 0);
      });

      setResults(sortedResults);

    } catch (err) {
      setError("An error occurred while searching. Please try again.");
      console.error(err);
    } finally {
      setIsSearching(false);
      setLoadingStep("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => window.location.reload()}>
            {/* Logo: Combining Search (Glass) + Insight (Sparkles) */}
            <div className="relative">
              <div className="bg-blue-600 p-1.5 rounded-lg shadow-sm group-hover:bg-blue-700 transition-colors">
                 <Search className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <div className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5 shadow-sm border border-slate-100">
                <Sparkles className="w-3 h-3 text-yellow-500 fill-yellow-500" />
              </div>
            </div>
            
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Luis<span className="text-blue-600">Xplain</span>
            </h1>
          </div>
          <div className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full hidden sm:block">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        
        {/* Search Section */}
        <div className={`transition-all duration-500 ease-in-out ${results.length > 0 || isSearching ? 'mb-8' : 'mb-32 mt-16'}`}>
          <div className="flex flex-col items-center text-center space-y-5 mb-8">
            {!results.length && !isSearching && (
              <>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                  Why did you get that result?
                </h2>
                <p className="text-lg text-slate-600 max-w-xl">
                  Search with <span className="font-semibold text-slate-800">LuisXplain</span> and see exactly <span className="font-semibold text-blue-600">why</span> every single page is relevant to your intent.
                </p>
              </>
            )}
            <div className="w-full max-w-2xl pt-2">
              <SearchBar onSearch={handleSearch} isLoading={isSearching} />
            </div>
            {isSearching && (
               <div className="flex items-center gap-2 text-sm font-medium text-blue-600 animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {loadingStep}
               </div>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-8 flex items-center gap-3 animate-fade-in">
            <Info className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* Results Area */}
        {(searchIntent || results.length > 0) && (
          <div className="animate-fade-in space-y-8">
            
            {/* 1. Query Intent Analysis Card */}
            {searchIntent && (
                <IntentCard intent={searchIntent} summary={searchSummary || undefined} />
            )}

            {/* 2. Results List */}
            {results.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <Search className="w-5 h-5 text-slate-400" />
                  <h3 className="text-xl font-bold text-slate-900">
                    Analyzed Search Results <span className="text-slate-400 font-normal text-lg">({results.length} found)</span>
                  </h3>
                </div>
                
                <div className="space-y-6">
                  {results.map((item, index) => (
                    // Index + 1 is passed as rank, but since we re-sorted, this is the "Relevance Rank"
                    <ResultCard key={item.id} item={item} rank={index + 1} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Global Styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};

export default App;