import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Compass, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  BookOpen, 
  Dumbbell, 
  Bot, 
  Zap, 
  Trophy 
} from 'lucide-react';
import { LearningPathNode } from '../types';
import { NavTab } from './Navbar';

interface LearningPathProps {
  onNavigate: (tab: NavTab) => void;
  onAskTeacher: (topic: string) => void;
}

export const LearningPath: React.FC<LearningPathProps> = ({ onNavigate, onAskTeacher }) => {
  const { userProfile, awardXP } = useAuth();

  const [customGoal, setCustomGoal] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Default structured 4-week roadmap
  const [roadmap, setRoadmap] = useState<LearningPathNode[]>([
    {
      id: 'step_1',
      title: 'Week 1: Linear Equations & Systems',
      description: 'Master 1-variable and 2-variable linear equations, slope-intercept form, and elimination methods.',
      category: 'Algebra',
      difficulty: 'Medium',
      completed: true,
      milestones: [
        'Solving 1-step & multi-step equations',
        'Graphing linear relations & calculating slope',
        'Substitution and elimination methods for 2x2 systems'
      ]
    },
    {
      id: 'step_2',
      title: 'Week 2: Quadratic Equations & Factoring',
      description: 'Factoring trinomials, completing the square, vertex form, and mastering the quadratic formula.',
      category: 'Algebra',
      difficulty: 'Medium',
      completed: false,
      milestones: [
        'Factoring quadratic trinomials: ax^2 + bx + c',
        'Using the Quadratic Formula & Discriminant analysis',
        'Finding parabolas vertex and axis of symmetry'
      ]
    },
    {
      id: 'step_3',
      title: 'Week 3: Geometry & Trigonometric Functions',
      description: 'Pythagorean theorem, special right triangles (30-60-90, 45-45-90), Sine, Cosine, and Tangent.',
      category: 'Trigonometry',
      difficulty: 'Hard',
      completed: false,
      milestones: [
        'SOH-CAH-TOA trigonometric ratios in right triangles',
        'Unit circle radians and angle conversion',
        'Proving standard Pythagorean trigonometric identities'
      ]
    },
    {
      id: 'step_4',
      title: 'Week 4: Functions, Graphs & Intro to Calculus',
      description: 'Function composition, inverse functions, limit notation, and the conceptual definition of instantaneous rate of change.',
      category: 'Calculus',
      difficulty: 'Hard',
      completed: false,
      milestones: [
        'Domain, range, and composite functions',
        'Intuitive concept of limits as x approaches a',
        'Power rule for derivatives: d/dx(x^n) = n x^(n-1)'
      ]
    }
  ]);

  const handleGenerateRoadmap = async () => {
    if (!customGoal.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('/api/math/learning-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: userProfile?.grade || 'High School',
          level: userProfile?.level || 'Intermediate',
          goal: customGoal.trim()
        })
      });

      if (!res.ok) throw new Error('Roadmap generator error');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setRoadmap(data);
      }
    } catch (err) {
      // Keep existing
    } finally {
      setLoading(false);
    }
  };

  const toggleMilestone = (nodeId: string) => {
    setRoadmap(prev => prev.map(node => {
      if (node.id === nodeId) {
        const nextState = !node.completed;
        if (nextState) {
          awardXP(50, `Completed roadmap milestone: ${node.title}`);
        }
        return { ...node, completed: nextState };
      }
      return node;
    }));
  };

  const completedCount = roadmap.filter(n => n.completed).length;
  const progressPercent = Math.round((completedCount / roadmap.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 bg-linear-to-r from-blue-900 via-indigo-950 to-slate-900 rounded-3xl text-white border border-blue-800/40 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-blue-200">
              <Compass className="w-3 h-3 text-blue-300" />
              <span>Personalized Curriculum</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Adaptive Mathematics Learning Roadmap</h1>
            <p className="text-xs text-blue-200/80">
              Your customized step-by-step master plan tailored to your grade and academic goals.
            </p>
          </div>

          {/* Overall Roadmap Progress */}
          <div className="bg-white/10 p-3.5 px-4 rounded-2xl border border-white/15 text-center min-w-[140px]">
            <p className="text-[10px] uppercase font-bold text-blue-200">Roadmap Progress</p>
            <p className="text-xl font-black text-white">{progressPercent}%</p>
            <p className="text-[10px] text-blue-200">{completedCount} of {roadmap.length} Milestones</p>
          </div>
        </div>
      </div>

      {/* Goal Customizer Input */}
      <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <input
          type="text"
          value={customGoal}
          onChange={(e) => setCustomGoal(e.target.value)}
          placeholder="e.g. Master AP Calculus AB in 6 Weeks, or Ace High School Geometry..."
          className="flex-1 w-full px-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
        />
        <button
          onClick={handleGenerateRoadmap}
          disabled={loading || !customGoal.trim()}
          className="w-full sm:w-auto py-2.5 px-5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs active:scale-95 transition-all flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate AI Plan</span>
            </>
          )}
        </button>
      </div>

      {/* Timeline Steps */}
      <div className="relative pl-6 sm:pl-8 border-l-2 border-indigo-200 dark:border-indigo-900/60 space-y-6 ml-4 sm:ml-6">
        {roadmap.map((node, idx) => {
          return (
            <div key={node.id} className="relative group">
              
              {/* Timeline Marker Circle */}
              <div 
                onClick={() => toggleMilestone(node.id)}
                className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 cursor-pointer flex items-center justify-center transition-all ${
                  node.completed
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/30'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400 hover:border-indigo-500'
                }`}
              >
                {node.completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-3 h-3" />}
              </div>

              {/* Roadmap Content Card */}
              <div className={`p-6 bg-white dark:bg-slate-900 rounded-3xl border transition-all ${
                node.completed
                  ? 'border-emerald-200 dark:border-emerald-800/60 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 shadow-xs'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                      {node.category}
                    </span>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                      {node.title}
                    </h3>
                  </div>

                  <span className={`text-[11px] font-bold self-start sm:self-auto ${
                    node.completed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                  }`}>
                    {node.completed ? 'Milestone Completed! (+50 XP)' : 'In Progress'}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium mb-4">
                  {node.description}
                </p>

                {/* Sub-milestones */}
                {node.milestones && node.milestones.length > 0 && (
                  <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 space-y-1.5 mb-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Core Objectives:</p>
                    {node.milestones.map((m, mIdx) => (
                      <div key={mIdx} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                        <span>{m}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Card Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => toggleMilestone(node.id)}
                    className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-colors ${
                      node.completed
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    }`}
                  >
                    {node.completed ? 'Mark as Incomplete' : 'Mark as Completed (+50 XP)'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onAskTeacher(`Teach me all concepts in ${node.title} step by step`)}
                      className="py-1.5 px-3 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 font-bold text-xs rounded-xl border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5 transition-colors"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Learn with AI</span>
                    </button>

                    <button
                      onClick={() => onNavigate('practice')}
                      className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 transition-colors"
                    >
                      <Dumbbell className="w-3.5 h-3.5" />
                      <span>Practice Topic</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
