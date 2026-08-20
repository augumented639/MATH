import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Camera, 
  Upload, 
  Lightbulb, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight, 
  RotateCcw, 
  Image as ImageIcon, 
  AlertCircle, 
  Zap,
  BookmarkPlus,
  BookOpen
} from 'lucide-react';
import { MathText, InlineMath, BlockMath } from '../lib/mathRenderer';
import { MathKeyboard } from './MathKeyboard';
import { SolvedQuestion, MathStep } from '../types';

interface SolveProblemProps {
  initialQuestion?: string;
  onNavigateToPractice?: (topic: string) => void;
}

export const SolveProblem: React.FC<SolveProblemProps> = ({ initialQuestion = '', onNavigateToPractice }) => {
  const { userProfile, saveSolvedQuestion, awardXP } = useAuth();

  const [questionText, setQuestionText] = useState(initialQuestion);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showKeypad, setShowKeypad] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Solved result state
  const [solutionResult, setSolutionResult] = useState<{
    recognizedProblem?: string;
    topic?: string;
    difficulty?: string;
    understandProblem?: string;
    steps?: MathStep[];
    finalAnswer?: string;
    whyThisWorks?: string;
    similarProblem?: { question: string; answer: string };
  } | null>(null);

  // Progressive Hint Mode
  const [hintLevel, setHintLevel] = useState(0);
  const [hintsList, setHintsList] = useState<string[]>([]);
  const [hintLoading, setHintLoading] = useState(false);
  const [showSimilarAnswer, setShowSimilarAnswer] = useState(false);
  const [savedToHistory, setSavedToHistory] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPEG, etc.)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSolve = async () => {
    if (!questionText.trim() && !selectedImage) {
      setError('Please enter a math question or upload a photo.');
      return;
    }

    setLoading(true);
    setError(null);
    setSolutionResult(null);
    setHintLevel(0);
    setHintsList([]);
    setShowSimilarAnswer(false);
    setSavedToHistory(false);

    try {
      const res = await fetch('/api/math/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questionText.trim(),
          imageBase64: selectedImage,
          grade: userProfile?.grade || 'High School',
          topic: 'Mathematics'
        })
      });

      if (!res.ok) {
        throw new Error('Problem solving service error');
      }

      const data = await res.json();
      setSolutionResult(data);

      // Auto-save to student problem history & award XP
      if (data.finalAnswer) {
        await saveSolvedQuestion({
          question: data.recognizedProblem || questionText || 'Photo Problem',
          topic: data.topic || 'Algebra',
          difficulty: (data.difficulty as any) || 'Medium',
          understandProblem: data.understandProblem,
          steps: data.steps || [],
          finalAnswer: data.finalAnswer,
          whyThisWorks: data.whyThisWorks,
          similarProblem: data.similarProblem,
          isCorrect: true
        });
        setSavedToHistory(true);
      }
    } catch (err: any) {
      setError(err.message || 'Could not analyze math problem. Please check input formatting.');
    } finally {
      setLoading(false);
    }
  };

  // Progressive Hint Generator
  const handleRequestHint = async () => {
    const nextLevel = hintLevel + 1;
    const currentProblem = solutionResult?.recognizedProblem || questionText;
    if (!currentProblem) {
      setError('Please enter a problem before requesting hints.');
      return;
    }

    setHintLoading(true);
    try {
      const res = await fetch('/api/math/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: currentProblem,
          currentHintLevel: nextLevel
        })
      });

      if (!res.ok) throw new Error('Hint service error');
      const data = await res.json();
      
      setHintsList(prev => [...prev, data.hint || data.guidingQuestion]);
      setHintLevel(nextLevel);
      awardXP(10, 'Requested Socratic Hint');
    } catch (err: any) {
      setError('Could not generate hint at this time.');
    } finally {
      setHintLoading(false);
    }
  };

  const insertSymbol = (sym: string) => {
    setQuestionText(prev => prev + sym);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-6 bg-linear-to-r from-purple-900 via-indigo-950 to-slate-900 rounded-3xl text-white border border-purple-800/40 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-purple-200">
              <Sparkles className="w-3 h-3 text-pink-300" />
              <span>Step-by-Step Pedagogical Solver</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Interactive Math Problem Solver</h1>
            <p className="text-xs text-purple-200/80">
              Type an equation or upload a photo from your homework to understand the underlying solution logic.
            </p>
          </div>

          <button
            onClick={() => setShowKeypad(!showKeypad)}
            className="py-2 px-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition-all self-start sm:self-auto"
          >
            {showKeypad ? 'Close Keypad' : 'Open Math Keypad'}
          </button>
        </div>
      </div>

      {/* Input Box Card */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        
        {/* Math input area */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            1. Enter Your Math Question or Equation
          </label>
          <textarea
            rows={3}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="e.g. Solve 2x + 5 = 15, or Find the roots of x^2 - 7x + 12 = 0, or \\int (3x^2 + 4) dx..."
            className="w-full p-4 text-sm font-mono bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-purple-500 text-slate-900 dark:text-white resize-none"
          />
        </div>

        {/* Math Keypad */}
        {showKeypad && (
          <MathKeyboard onInsert={insertSymbol} />
        )}

        {/* Photo Upload Box */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            2. Or Snap / Upload Photo of Math Problem
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageUpload}
            className="hidden"
          />

          {selectedImage ? (
            <div className="relative p-3 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src={selectedImage} alt="Math upload" className="w-14 h-14 object-cover rounded-xl border border-purple-300 dark:border-purple-700" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Photo Selected</p>
                  <p className="text-[11px] text-purple-600 dark:text-purple-400">Ready for AI Vision OCR & reasoning</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 p-2"
              >
                Remove
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-4 text-center cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-850 flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Camera className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Click to Take Photo or Upload Image
                </p>
                <p className="text-[11px] text-slate-400">
                  Supports textbook questions, handwritten formulas, or worksheet screenshots
                </p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          
          {/* Give me a hint button */}
          <button
            type="button"
            onClick={handleRequestHint}
            disabled={hintLoading || (!questionText.trim() && !solutionResult)}
            className="py-2.5 px-4 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-700 dark:text-amber-300 font-bold text-xs rounded-xl border border-amber-200 dark:border-amber-800 shadow-2xs active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>{hintLoading ? 'Generating Hint...' : hintLevel > 0 ? `Give Me Next Hint (#${hintLevel + 1})` : 'Give Me a Hint (Hint Mode)'}</span>
          </button>

          {/* Full Step-by-Step Solve Button */}
          <button
            type="button"
            onClick={handleSolve}
            disabled={loading || (!questionText.trim() && !selectedImage)}
            className="py-2.5 px-6 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-purple-500/20 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Analyzing & Solving Step-by-Step...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-pink-200" />
                <span>Explain Step-by-Step Solution</span>
              </>
            )}
          </button>

        </div>

      </div>

      {/* Progressive Hints Display Drawer */}
      {hintsList.length > 0 && (
        <div className="p-6 bg-linear-to-br from-amber-50/80 via-orange-50/40 to-transparent dark:from-amber-950/20 dark:to-slate-900 rounded-3xl border border-amber-200 dark:border-amber-800/60 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-500" />
              Socratic Hints ({hintsList.length} unlocked)
            </h3>
            <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
              Try working it out with these hints before revealing the full solution!
            </span>
          </div>

          <div className="space-y-2.5">
            {hintsList.map((hintText, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-white dark:bg-slate-800 rounded-xl border border-amber-200/80 dark:border-slate-700 shadow-2xs"
              >
                <span className="text-[10px] uppercase font-extrabold text-amber-600 dark:text-amber-400 block mb-1">
                  Hint #{idx + 1}
                </span>
                <MathText content={hintText} className="text-xs text-slate-800 dark:text-slate-200" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Pedagogical Solution Results */}
      {solutionResult && (
        <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6 animate-in slide-in-from-bottom-3 duration-300">
          
          {/* Header Tag */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 text-xs font-bold uppercase rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {solutionResult.topic || 'Mathematics'}
              </span>
              <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Difficulty: {solutionResult.difficulty || 'Medium'}
              </span>
            </div>

            {savedToHistory && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Saved to Problem History (+30 XP)
              </span>
            )}
          </div>

          {/* Section 1: Problem */}
          <div className="space-y-1">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Problem</h4>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 font-medium text-slate-900 dark:text-white">
              <MathText content={solutionResult.recognizedProblem || questionText} />
            </div>
          </div>

          {/* Section 2: Understand the Problem */}
          {solutionResult.understandProblem && (
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Understand the Problem
              </h4>
              <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                <MathText content={solutionResult.understandProblem} />
              </div>
            </div>
          )}

          {/* Section 3: Step-by-Step Solution */}
          {solutionResult.steps && solutionResult.steps.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Step-by-Step Solution
              </h4>

              <div className="space-y-3">
                {solutionResult.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-linear-to-tr from-purple-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center shadow-2xs">
                        {step.stepNumber || idx + 1}
                      </div>
                      <h5 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                        {step.title || `Step ${idx + 1}`}
                      </h5>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 pl-8 leading-relaxed">
                      {step.explanation}
                    </p>

                    {step.expression && (
                      <div className="pl-8 pt-1">
                        <MathText content={step.expression} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 4: Final Answer */}
          {solutionResult.finalAnswer && (
            <div className="p-5 rounded-2xl bg-linear-to-r from-emerald-500/10 via-teal-500/10 to-transparent dark:from-emerald-950/40 dark:to-slate-900 border-2 border-emerald-500/30 dark:border-emerald-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
                  Final Answer
                </span>
                <div className="text-base sm:text-lg font-black text-emerald-900 dark:text-emerald-200">
                  <MathText content={solutionResult.finalAnswer} />
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
          )}

          {/* Section 5: Why This Works */}
          {solutionResult.whyThisWorks && (
            <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                Why This Works (Underlying Mathematical Theorem)
              </h4>
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {solutionResult.whyThisWorks}
              </p>
            </div>
          )}

          {/* Section 6: Try a Similar Problem */}
          {solutionResult.similarProblem && (
            <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/60 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-purple-500" />
                  Try a Similar Practice Problem
                </h4>
                <button
                  type="button"
                  onClick={() => setShowSimilarAnswer(!showSimilarAnswer)}
                  className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
                >
                  {showSimilarAnswer ? 'Hide Answer' : 'Reveal Solution'}
                </button>
              </div>

              <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-purple-100 dark:border-slate-700">
                <MathText content={solutionResult.similarProblem.question} className="text-xs font-semibold text-slate-900 dark:text-white" />
              </div>

              {showSimilarAnswer && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-300 animate-in fade-in">
                  Answer: <MathText content={solutionResult.similarProblem.answer} />
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
