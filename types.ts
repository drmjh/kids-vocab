export interface WordDefinition {
  pos: string;
  meaning: string;
}

export interface Word {
  id: string;
  term: string;
  definitions: WordDefinition[]; // Changed from single pos/definition to array
  synonyms: string[];
  antonyms: string[];
  example?: string;
}

export interface Unit {
  id: string;
  title: string;
  words: Word[];
  createdAt: number;
}

export enum AppMode {
  HOME = 'HOME',
  UNIT_VIEW = 'UNIT_VIEW', // New mode for viewing a specific unit
  INPUT = 'INPUT',
  STUDY = 'STUDY',
  QUIZ = 'QUIZ',
  STORY = 'STORY',
  ADMIN = 'ADMIN'
}

export interface QuizQuestion {
  word: Word;
  options: string[]; // array of definitions
  correctOptionIndex: number;
  hintPos: string; // The POS corresponding to the correct answer
}