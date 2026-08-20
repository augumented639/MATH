import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, User, Award, Flame, Zap, Target, BookOpen, CheckCircle2, Moon, Sun, LogOut, LogIn } from 'lucide-react';
import { GradeLevel, MathLevel } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenAuth,
  darkMode,
  toggleDarkMode
}) => {
  const { userProfile, isGuest, updateUserProfile, logout, achievements } = useAuth();
  
  const [name, setName] = useState(userProfile?.name || '');
  const [grade, setGrade] = useState<GradeLevel>(userProfile?.grade || 'High School (Grades 9-12)');
  const [level, setLevel] = useState<MathLevel>(userProfile?.level || 'Intermediate');
  const [goals, setGoals] = useState(userProfile?.learningGoals || '');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({
      name,
      grade,
      level,
      learningGoals: goals
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-linear-to-r from-indigo-50/70 via-white to-purple-50/70 dark:from-slate-800/80 dark:to-slate-900">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-indigo-500/25">
              {userProfile?.name ? userProfile.name.charAt(0).toUpperCase() : 'M'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {userProfile?.name || 'Student Profile'}
                </h3>
                {isGuest && (
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 rounded-full border border-amber-200 dark:border-amber-800">
                    Guest Mode
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {userProfile?.email || 'Guest Student'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Quick Stats Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                XP
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-indigo-900/60 dark:text-indigo-300">Total XP</p>
                <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">{userProfile?.xp || 0}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-amber-900/60 dark:text-amber-300">Streak</p>
                <p className="text-lg font-black text-amber-600 dark:text-amber-400">{userProfile?.streak || 1} Days</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-emerald-900/60 dark:text-emerald-300">Solved</p>
                <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">{userProfile?.totalSolved || 0}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase text-purple-900/60 dark:text-purple-300">Accuracy</p>
                <p className="text-lg font-black text-purple-600 dark:text-purple-400">{userProfile?.accuracy || 100}%</p>
              </div>
            </div>
          </div>

          {/* Form settings */}
          <form onSubmit={handleSave} className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Academic Preferences</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Student Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Grade Level</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as GradeLevel)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                >
                  <option value="Elementary (Grades 1-5)">Elementary (Grades 1-5)</option>
                  <option value="Middle School (Grades 6-8)">Middle School (Grades 6-8)</option>
                  <option value="High School (Grades 9-12)">High School (Grades 9-12)</option>
                  <option value="College / Undergraduate">College / Undergraduate</option>
                  <option value="Lifelong Learner">Lifelong Learner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Mathematics Proficiency Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as MathLevel)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                >
                  <option value="Beginner">Beginner (Foundational)</option>
                  <option value="Intermediate">Intermediate (Standard)</option>
                  <option value="Advanced">Advanced (Honors / AP)</option>
                  <option value="Expert">Expert (Competition / Olympiad)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Theme Appearance</label>
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {darkMode ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                    {darkMode ? 'Dark Theme' : 'Light Theme'}
                  </span>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">Toggle</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Goals & Focus Areas</label>
              <textarea
                rows={2}
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                placeholder="e.g. Master quadratic factoring, improve geometry score, prepare for calculus exam..."
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white resize-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="submit"
                className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {saved ? 'Saved Changes!' : 'Save Preferences'}
              </button>
            </div>
          </form>

          {/* Badges & Achievements Showcase */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              Trophies & Badges ({achievements.filter(a => a.unlocked).length} / {achievements.length} Unlocked)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {achievements.map((badge) => (
                <div
                  key={badge.id}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    badge.unlocked
                      ? 'bg-linear-to-b from-amber-50/60 to-orange-50/40 dark:from-amber-950/20 dark:to-orange-950/10 border-amber-200 dark:border-amber-800/60'
                      : 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 opacity-50 grayscale'
                  }`}
                >
                  <div className={`w-9 h-9 mx-auto mb-2 rounded-xl flex items-center justify-center ${
                    badge.unlocked ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                  }`}>
                    <Award className="w-4 h-4" />
                  </div>
                  <h5 className="font-bold text-xs text-slate-900 dark:text-white leading-tight">{badge.title}</h5>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">{badge.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Account Actions */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            {isGuest ? (
              <button
                type="button"
                onClick={() => { onClose(); onOpenAuth(); }}
                className="w-full sm:w-auto py-2 px-4 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Sign In / Save Progress Permanently
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { logout(); onClose(); }}
                className="w-full sm:w-auto py-2 px-4 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-300 font-semibold text-xs rounded-xl border border-rose-200 dark:border-rose-800 flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto py-2 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-xs rounded-xl"
            >
              Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
