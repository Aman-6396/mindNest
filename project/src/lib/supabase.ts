import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Chapter {
  id: string;
  title: string;
  description: string;
  subject: string;
  order_index: number;
  is_always_unlocked: boolean;
}

export interface Subtopic {
  id: string;
  chapter_id: string;
  title: string;
  theory_content: string;
  examples: { sentence: string; explanation: string }[];
  order_index: number;
}

export interface Question {
  id: string;
  subtopic_id: string;
  question_text: string;
  correct_answer: string;
  options: string[];
  explanation: string;
  difficulty_level: number;
}

export interface SimilarQuestion {
  id: string;
  original_question_id: string;
  question_text: string;
  correct_answer: string;
  options: string[];
  explanation: string;
}

export interface SubtopicProgress {
  id: string;
  user_id: string;
  subtopic_id: string;
  is_unlocked: boolean;
  accuracy_percentage: number;
  total_questions_attempted: number;
  correct_answers: number;
  last_practiced_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  chapter_id: string;
  is_unlocked: boolean;
  total_subtopics: number;
  completed_subtopics: number;
  overall_accuracy: number;
  last_practiced_at: string;
}

export interface WeakConcept {
  id: string;
  user_id: string;
  subtopic_id: string;
  error_count: number;
  last_error_at: string;
}

export interface Topic extends Chapter {}
