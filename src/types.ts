export type TabType = 'lesson-prep' | 'socratic-chat' | 'essay-grader';

export interface KeyConcept {
  term: string;
  definition: string;
}

export interface SlideItem {
  slideNumber: number;
  title: string;
  bullets: string[];
  visualSuggestion: string;
}

export interface DiscussionPrompt {
  question: string;
  teacherFollowUp: string;
}

export interface LessonPlanData {
  learningObjectives: string[];
  keyConcepts: KeyConcept[];
  slides: SlideItem[];
  discussionPrompts: DiscussionPrompt[];
  pedagogicalTip?: string;
  topic?: string;
  gradeLevel?: string;
  generatedAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ScoreCriterion {
  name?: string;
  score: number;
  maxScore: number;
  level: string;
  feedback: string;
}

export interface ScoreBreakdown {
  argumentAndThesis: ScoreCriterion;
  structureAndFlow: ScoreCriterion;
  evidenceAndReasoning: ScoreCriterion;
  mechanicsAndClarity: ScoreCriterion;
}

export interface RubricCriterionItem {
  id?: string;
  name: string;
  score: number;
  maxScore: number;
  level: string;
  feedback: string;
}

export interface FeedbackItem {
  title: string;
  quote?: string;
  explanation?: string;
  suggestion?: string;
}

export interface EssayGradeResult {
  overallScore: number;
  letterGrade: string;
  wordCount: number;
  detectedGenre?: string;
  rubricLevel?: string;
  customRubricNotes?: string;
  criteria?: RubricCriterionItem[];
  scoreBreakdown: ScoreBreakdown;
  strengths: FeedbackItem[];
  growthAreas: FeedbackItem[];
  shareableStudentSummary: string;
  gradedAt?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type?: 'success' | 'info' | 'warning' | 'error';
}
