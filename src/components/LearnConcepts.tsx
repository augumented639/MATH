import React, { useState } from 'react';
import { MATH_CATEGORIES, SubTopicInfo } from '../data/mathCurriculum';
import { MathCategory } from '../types';
import { 
  BookOpen, 
  ChevronRight, 
  Sparkles, 
  Dumbbell, 
  Bot, 
  HelpCircle, 
  CheckCircle2, 
  Calculator, 
  Layers 
} from 'lucide-react';
import { MathText, InlineMath, BlockMath } from '../lib/mathRenderer';
import { NavTab } from './Navbar';

interface LearnConceptsProps {
  onNavigate: (tab: NavTab) => void;
  onSelectTopicForPractice?: (topic: string) => void;
  onAskTeacherAboutTopic?: (topic: string) => void;
}

export const LearnConcepts: React.FC<LearnConceptsProps> = ({
  onNavigate,
  onSelectTopicForPractice,
  onAskTeacherAboutTopic
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MathCategory>('Basic Mathematics');
  const activeCategoryData = MATH_CATEGORIES.find(c => c.category === selectedCategory) || MATH_CATEGORIES[0];
  const [selectedSubtopic, setSelectedSubtopic] = useState<SubTopicInfo>(activeCategoryData.subtopics[0]);

  const handleCategoryChange = (cat: MathCategory) => {
    setSelectedCategory(cat);
    const catData = MATH_CATEGORIES.find(c => c.category === cat);
    if (catData && catData.subtopics.length > 0) {
      setSelectedSubtopic(catData.subtopics[0]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 bg-linear-to-r from-emerald-900 via-teal-950 to-slate-900 rounded-3xl text-white border border-emerald-800/40 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-emerald-200">
              <BookOpen className="w-3 h-3 text-emerald-300" />
              <span>Core Mathematics Syllabus</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Interactive Concept Learning & Formula Sheet</h1>
            <p className="text-xs text-emerald-200/80">
              Master fundamental theorems, formulas, and step-by-step example breakdowns across all 6 mathematical domains.
            </p>
          </div>

          <button
            onClick={() => onNavigate('practice')}
            className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md active:scale-95 transition-all flex items-center gap-2 self-start sm:self-auto"
          >
            <Dumbbell className="w-4 h-4" />
            Go to Practice Mode
          </button>
        </div>
      </div>

      {/* Categories Horizontal Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {MATH_CATEGORIES.map((cat) => {
          const isSelected = cat.category === selectedCategory;
          return (
            <button
              key={cat.category}
              onClick={() => handleCategoryChange(cat.category)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <span>{cat.category}</span>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Subtopics List (Left) + Detail View (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Subtopics of selected category */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-400 mb-3">
              {selectedCategory} Modules
            </h3>

            <div className="space-y-2">
              {activeCategoryData.subtopics.map((sub) => {
                const isCurrent = sub.id === selectedSubtopic.id;
                return (
                  <div
                    key={sub.id}
                    onClick={() => setSelectedSubtopic(sub)}
                    className={`p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800/80 shadow-2xs'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs">{sub.name}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{sub.description}</p>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: Selected Subtopic Details & Formulas */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Subtopic Overview Card */}
          <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {selectedSubtopic.category}
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                  {selectedSubtopic.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {selectedSubtopic.description}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => {
                    if (onSelectTopicForPractice) {
                      onSelectTopicForPractice(selectedSubtopic.name);
                    } else {
                      onNavigate('practice');
                    }
                  }}
                  className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs active:scale-95 transition-all flex items-center gap-1.5"
                >
                  <Dumbbell className="w-3.5 h-3.5" />
                  <span>Practice</span>
                </button>
                <button
                  onClick={() => {
                    if (onAskTeacherAboutTopic) {
                      onAskTeacherAboutTopic(`Teach me ${selectedSubtopic.name} from beginning to mastery with examples`);
                    } else {
                      onNavigate('teacher');
                    }
                  }}
                  className="py-2 px-3 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 font-bold text-xs rounded-xl border border-indigo-200 dark:border-indigo-800 active:scale-95 transition-all flex items-center gap-1.5"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Ask AI Tutor</span>
                </button>
              </div>
            </div>

            {/* Key Concepts Checklist */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Key Mathematical Concepts
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedSubtopic.keyConcepts.map((concept, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl border border-slate-200/80 dark:border-slate-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{concept}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Formula Reference Sheet */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-1.5">
                <Calculator className="w-4 h-4" />
                Formula & Theorem Reference
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedSubtopic.formulaSheet.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5"
                  >
                    <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200">{item.label}</h5>
                    <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-center font-mono">
                      <InlineMath latex={item.latex} className="text-sm font-bold text-emerald-950 dark:text-emerald-300" />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Worked Example Problem */}
            <div className="p-5 rounded-2xl bg-linear-to-br from-emerald-50/60 via-teal-50/30 to-transparent dark:from-emerald-950/20 dark:to-slate-850 border border-emerald-200 dark:border-emerald-800/60 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                Step-by-Step Worked Example
              </h4>

              <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-slate-700 font-medium text-xs sm:text-sm text-slate-900 dark:text-white">
                <MathText content={selectedSubtopic.exampleProblem.question} />
              </div>

              <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300 pl-2 border-l-2 border-emerald-400 dark:border-emerald-600">
                <p className="font-semibold text-slate-900 dark:text-white">Explanation:</p>
                <MathText content={selectedSubtopic.exampleProblem.stepExplanation} />
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <span>Final Result:</span>
                <span className="p-1 px-2.5 bg-white dark:bg-slate-900 rounded-lg border border-emerald-300 dark:border-emerald-800">
                  <InlineMath latex={selectedSubtopic.exampleProblem.finalAnswer} />
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
