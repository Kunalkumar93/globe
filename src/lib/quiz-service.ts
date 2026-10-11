import type {
  QuizQuestion,
  QuizCategory,
  QuizDifficulty,
  UserAnswer,
  QuizSessionSummary,
} from "@/types/quiz";
import rawQuestions from "@/data/quiz-questions.json";

const allQuestions: QuizQuestion[] = rawQuestions as QuizQuestion[];

/**
 * Shuffles an array using Fisher-Yates algorithm.
 */
function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Safely shuffles a question's choices while preserving the correctChoiceIndex mapping.
 */
export function shuffleQuestionChoices(question: QuizQuestion): QuizQuestion {
  const originalCorrectChoice = question.choices[question.correctChoiceIndex];
  const shuffledChoices = shuffleArray(question.choices);
  const newCorrectIndex = shuffledChoices.indexOf(originalCorrectChoice);

  return {
    ...question,
    choices: shuffledChoices,
    correctChoiceIndex: newCorrectIndex,
  };
}

/**
 * Generates an interactive quiz session matching chosen category, difficulty, and question count.
 */
export function generateQuizSession(
  category: QuizCategory | "mixed" = "mixed",
  difficulty: QuizDifficulty | "all" = "all",
  questionCount: number = 8
): QuizQuestion[] {
  let pool = [...allQuestions];

  if (category !== "mixed") {
    pool = pool.filter((q) => q.category === category);
  }

  if (difficulty !== "all") {
    pool = pool.filter((q) => q.difficulty === difficulty);
  }

  // If pool has fewer than requested, relax difficulty filter
  if (pool.length < questionCount && difficulty !== "all") {
    pool = category === "mixed" ? [...allQuestions] : allQuestions.filter((q) => q.category === category);
  }

  // Shuffle the pool and slice
  const selected = shuffleArray(pool).slice(0, questionCount);

  // Safely shuffle choices for each question
  return selected.map((q) => shuffleQuestionChoices(q));
}

/**
 * Computes end-of-session performance summary.
 */
export function computeSessionSummary(
  answers: UserAnswer[],
  category: QuizCategory | "mixed",
  difficulty: QuizDifficulty | "all"
): QuizSessionSummary {
  const totalQuestions = answers.length;
  const correctAnswers = answers.filter((a) => a.isCorrect).length;
  const scorePercentage =
    totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

  return {
    totalQuestions,
    correctAnswers,
    scorePercentage,
    answers,
    category,
    difficulty,
  };
}
