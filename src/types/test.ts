export type QuestionType = 'qcm' | 'multiple-choice' | 'free-text';

export interface Question {
  id: string;
  type: QuestionType;
  questionKey: string; // Changed from 'question' to 'questionKey'
  optionsKeys?: string[]; // Changed from 'options' to 'optionsKeys'
  correctAnswerKey: string | string[]; // Changed from 'correctAnswer' to 'correctAnswerKey'
  explanationKey: string; // Changed from 'explanation' to 'explanationKey'
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  category: 'Grammaire' | 'Vocabulaire' | 'Oral' | 'Compréhension' | 'Écrit';
}

export interface TestDefinition {
  id: string;
  nameKey: string; // Changed from 'name' to 'nameKey'
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  category: 'Grammaire' | 'Vocabulaire' | 'Oral' | 'Compréhension' | 'Écrit' | 'Général';
  descriptionKey: string; // Changed from 'description' to 'descriptionKey'
  questions: Question[];
  durationMinutes?: number; // Optional for timed tests
}

export interface UserAnswer {
  questionId: string;
  userResponse: string | string[];
  isCorrect: boolean;
}

export interface TestResult {
  id?: string; // Supabase ID
  user_id: string;
  test_id: string; // ID of the test taken
  score: number; // Percentage score
  total_questions: number;
  correct_answers: number;
  answers: UserAnswer[]; // Array of user's answers and correctness
  taken_at: string; // ISO date string
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  category: 'Grammaire' | 'Vocabulaire' | 'Oral' | 'Compréhension' | 'Écrit' | 'Général';
  test_name: string; // To display in history without fetching test definition (this will still be the raw name, but the display will use the key)
}