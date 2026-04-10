'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, ChevronDown, ChevronUp, Brain } from 'lucide-react';

interface ReasoningContentProps {
  content: string;
  isExpanded: boolean;
  onToggle: () => void;
}

export function ReasoningContent({
  content,
  isExpanded,
  onToggle,
}: ReasoningContentProps) {
  if (!content) return null;

  return (
    <div className="w-full"
    >
      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="flex items-center gap-2 px-4 py-2.5 text-sm rounded-xl transition-all duration-200 w-full bg-gradient-to-r from-amber-500/10 to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20 border border-amber-500/20 hover:border-amber-500/40"
      >
        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center"
        >
          <Brain className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="font-medium flex-1 text-left text-amber-200"
        >思考过程</span>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4 text-amber-400" />
        </motion.div>
      </button>

      {/* Reasoning content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2 px-4 py-4 text-sm rounded-xl whitespace-pre-wrap bg-slate-900/50 border border-amber-500/20 text-amber-100/80 leading-relaxed"
            >
              {content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
