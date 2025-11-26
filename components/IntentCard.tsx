import React from 'react';
import { Sparkles, Compass, Bot } from 'lucide-react';

interface IntentCardProps {
  intent: string;
  summary?: string;
}

export const IntentCard: React.FC<IntentCardProps> = ({ intent, summary }) => {
  return (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden mb-8 animate-fade-in">
      
      {/* Primary Section: Response Summary (Answer) */}
      {summary && (
        <div className="p-6 md:p-8 bg-gradient-to-br from-white to-blue-50/50">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="bg-blue-600 p-1.5 rounded-lg shadow-sm shadow-blue-200">
               <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-blue-700">
              Gemini Summary
            </h3>
          </div>
          <p className="text-slate-900 text-lg md:text-xl leading-relaxed font-medium">
            {summary}
          </p>
        </div>
      )}

      {/* Secondary Section: Query Intent (Context) */}
      <div className="px-6 py-4 md:px-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
        <div className="flex items-center gap-2 mt-0.5 shrink-0">
          <Compass className="w-4 h-4 text-slate-400" />
          <span className="sm:hidden text-xs font-bold uppercase text-slate-500 tracking-wider">Analysis</span>
        </div>
        <div className="flex-1">
           <h4 className="hidden sm:block text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-1">
             Query Intent Analysis
           </h4>
           <p className="text-sm text-slate-500 leading-relaxed italic">
            "{intent}"
           </p>
        </div>
      </div>
    </div>
  );
};