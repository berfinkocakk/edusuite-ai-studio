import React, { useState } from 'react';
import { LessonPlanData } from '../types';
import { X, ChevronLeft, ChevronRight, Presentation, Image as ImageIcon } from 'lucide-react';

interface SlideModalProps {
  plan: LessonPlanData | null;
  onClose: () => void;
}

export const SlideModal: React.FC<SlideModalProps> = ({ plan, onClose }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  if (!plan || !plan.slides || plan.slides.length === 0) return null;

  const currentSlide = plan.slides[currentSlideIndex];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Presentation className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="font-bold text-sm sm:text-base text-slate-100">
                {plan.topic} — Presentation Deck
              </h2>
              <p className="text-xs text-slate-400">
                Slide {currentSlideIndex + 1} of {plan.slides.length} • {plan.gradeLevel}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Active Slide View */}
        <div className="flex-1 p-6 sm:p-10 flex flex-col justify-between overflow-y-auto space-y-6">
          <div className="space-y-4">
            <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-400/30 inline-block">
              Slide {currentSlide.slideNumber}
            </span>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-serif tracking-tight leading-tight">
              {currentSlide.title}
            </h1>

            <div className="space-y-3 pt-4">
              {currentSlide.bullets.map((bullet, idx) => (
                <div key={idx} className="flex items-start gap-3 text-base sm:text-lg text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 mt-2.5 shrink-0" />
                  <span className="leading-relaxed">{bullet}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Suggestion / Image Prompt */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-start gap-3">
            <ImageIcon className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 block mb-1">
                Visual Concept & Graphic Prompt:
              </span>
              <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                "{currentSlide.visualSuggestion}"
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer: Controls */}
        <div className="px-6 py-4 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between">
          <div className="flex space-x-1.5">
            {plan.slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlideIndex(i)}
                className={`w-3 h-3 rounded-full transition-all ${
                  currentSlideIndex === i ? 'bg-indigo-500 w-7' : 'bg-slate-700 hover:bg-slate-600'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={currentSlideIndex === 0}
              onClick={() => setCurrentSlideIndex((prev) => Math.max(0, prev - 1))}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 rounded-xl text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              disabled={currentSlideIndex === plan.slides.length - 1}
              onClick={() => setCurrentSlideIndex((prev) => Math.min(plan.slides.length - 1, prev + 1))}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 rounded-xl text-xs font-semibold text-white transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
