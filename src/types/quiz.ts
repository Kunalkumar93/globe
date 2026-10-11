export type QuizCategory = "flag" | "capital" | "geography" | "landmark";

export type QuizDifficulty = "easy" | "medium" | "hard";

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuizDifficulty;
  prompt: string;
  choices: string[];
  correctChoiceIndex: number;
  explanation: string;
  countryCode?: string;
  flagEmoji?: string;
  imageUrl?: string;
  sourceUrl?: string;
}

export interface UserAnswer {
  questionId: string;
  selectedChoiceIndex: number;
  isCorrect: boolean;
  question: QuizQuestion;
}

export interface QuizSessionSummary {
  totalQuestions: number;
  correctAnswers: number;
  scorePercentage: number;
  answers: UserAnswer[];
  category: QuizCategory | "mixed";
  difficulty: QuizDifficulty | "all";
}
