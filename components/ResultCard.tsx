import React from 'react';
import { ExternalLink, Info, Globe, ShieldCheck } from 'lucide-react';
import { SearchResultItem } from '../types';

interface ResultCardProps {
  item: SearchResultItem;
  rank: number;
}

export const ResultCard: React.FC<ResultCardProps> = ({ item, rank }) => {
  const domain = new URL(item.uri).hostname.replace('www.', '');
  const analysis = item.analysis;
  
  // Dynamic color for match score
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (score >= 70) return 'bg-blue-100 text-blue-700 border-blue-200';
    return 'bg-amber-100 text-amber-700 border-amber-200';
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden flex flex-col lg:flex-row">
      
      {/* Left Panel: Source Content (60%) */}
      <div className="w-full lg:w-[60%] p-6 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
             <Globe className="w-3 h-3" />
             {domain}
          </div>
          {rank === 1 && (
            <div className="px-2 py-0.5 rounded-md bg-yellow-50 border border-yellow-200 text-[10px] font-bold text-yellow-700 uppercase tracking-wider">
              Top Result
            </div>
          )}
        </div>

        <a 
          href={item.uri} 
          target="_blank" 
          rel="noopener noreferrer"
          className="group block mb-3"
        >
          <h3 className="text-xl font-bold text-blue-700 group-hover:underline decoration-2 decoration-blue-200 leading-tight">
            {item.title}
          </h3>
        </a>

        <p className="text-slate-600 text-sm leading-relaxed mb-6 line-clamp-3">
          {analysis?.snippet || "Loading content summary..."}
        </p>

        <div className="mt-auto flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">
            Search Rank #{rank}
          </span>
          <a 
            href={item.uri}
            target="_blank"
            rel="noopener noreferrer" 
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors"
          >
            Visit Site <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Right Panel: AI Analysis (40%) */}
      <div className="w-full lg:w-[40%] bg-slate-50/50 p-6 flex flex-col relative overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-4 z-10">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider">
            <Info className="w-4 h-4 text-purple-600" />
            Why This Result?
          </div>
          {analysis && (
            <div className={`px-2.5 py-1 rounded text-xs font-bold border ${getScoreColor(analysis.matchScore)}`}>
              {analysis.matchScore}% Match
            </div>
          )}
        </div>

        {/* Explanation */}
        <div className="flex-grow z-10">
          <p className="text-slate-600 text-sm leading-relaxed">
            {analysis?.explanation}
          </p>
        </div>

        {/* Tags */}
        <div className="mt-5 flex flex-wrap gap-2 z-10">
          {analysis?.tags.map((tag, i) => (
            <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-500 uppercase tracking-wider shadow-sm">
              {tag}
            </span>
          ))}
        </div>

        {/* Decorative Background Icon */}
        <div className="absolute -bottom-6 -right-6 opacity-[0.03] z-0 pointer-events-none text-slate-900">
          <ShieldCheck className="w-32 h-32" />
        </div>
      </div>
    </div>
  );
};
