import React from 'react';
import { X, BookOpen, MessageSquareText, FileCheck2, Sparkles, CheckCircle2 } from 'lucide-react';

interface SuiteOverviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: 'lesson-prep' | 'socratic-chat' | 'essay-grader') => void;
}

export const SuiteOverviewModal: React.FC<SuiteOverviewModalProps> = ({
  isOpen,
  onClose,
  onSelectTab,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base text-slate-900">EduSuite AI Overview</h2>
              <p className="text-xs text-slate-500">
                3 Specialized Educational Intelligence Tools in One Unified Platform
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tool 1 */}
            <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-indigo-950">1: Lesson Prep Assistant</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Enter a topic and grade level to receive learning objectives, 5 presentation slides with visual prompts, and classroom discussion questions.
                </p>
              </div>
              <button
                onClick={() => {
                  onSelectTab('lesson-prep');
                  onClose();
                }}
                className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                Open Lesson Prep
              </button>
            </div>

            {/* Tool 2 */}
            <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <MessageSquareText className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-emerald-950">2: Student Chatbot</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  A patient Socratic tutor that breaks down concepts, asks guiding questions, and never gives away direct homework answers.
                </p>
              </div>
              <button
                onClick={() => {
                  onSelectTab('socratic-chat');
                  onClose();
                }}
                className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                Open Student Chat
              </button>
            </div>

            {/* Tool 3 */}
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-amber-950">3: Essay Grader</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Paste student writing to get visual score breakdowns across 4 criteria, quoted inline feedback, and a shareable student summary.
                </p>
              </div>
              <button
                onClick={() => {
                  onSelectTab('essay-grader');
                  onClose();
                }}
                className="w-full py-1.5 px-3 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                Open Essay Grader
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 mt-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Built for Real Classrooms
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              EduSuite AI is designed for teachers and students alike. It features instant Markdown export, PDF printable reports, text-to-speech audio for accessibility, and smart fallback simulation mode so every tool works reliably anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
