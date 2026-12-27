export interface VocabItem {
  word: string;
  ttsWord: string;
  ipa: string;
  meaning: string;
  example: string;
}

export interface DialogueLine {
  speaker: string | null;
  text: string;
}

export interface SentencePattern {
  pattern: string;
  meaning: string;
  dialogue: DialogueLine[];
}

export interface PhonicsItem {
  sound: string;
  word: string;
  ipa: string;
  sentence: string;
}

export interface QuizOption {
  key: string;
  text: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: QuizOption[];
  answer: string;
  explanation: string;
}

export interface UnitData {
  id: number;
  slug: string;
  route: string;
  book: number;
  theme: string;
  pages: string;
  titleEn: string;
  titleVi: string;
  emoji: string;
  color: string;
  objectives: string[];
  vocabulary: VocabItem[];
  sentencePatterns: SentencePattern[];
  phonics: {
    items: PhonicsItem[];
    tip: string;
  };
  chant: {
    title: string;
    lines: string[];
    ttsText: string;
  };
  quiz: QuizQuestion[];
  parentGuide: {
    steps: string[];
    aiPrompt: string;
  };
}

export interface ReviewChecklistItem {
  label: string;
  detail: string;
  phrases: string[];
}

export interface ReviewData {
  id: number;
  slug: string;
  route: string;
  title: string;
  book: number;
  emoji: string;
  units: number[];
  textbookInfo: string;
  story: string;
  focus: string;
  checklist: ReviewChecklistItem[];
}

export interface CurriculumData {
  meta: {
    title: string;
    textbook: string;
    productionUrl: string;
    totalUnits: number;
    totalReviews: number;
  };
  units: UnitData[];
  reviews: ReviewData[];
}
