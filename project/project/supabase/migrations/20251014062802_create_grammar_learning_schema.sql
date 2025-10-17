/*
  # Grammar Learning Platform Schema

  ## Overview
  Complete database schema for a grammar learning platform with adaptive learning features.

  ## New Tables

  ### 1. `topics`
  Main grammar topics that users can learn
  - `id` (uuid, primary key)
  - `title` (text) - Topic name (e.g., "Tenses", "Articles")
  - `description` (text) - Brief description
  - `order_index` (integer) - Display order
  - `created_at` (timestamptz)

  ### 2. `subtopics`
  Theory points within each topic
  - `id` (uuid, primary key)
  - `topic_id` (uuid, foreign key to topics)
  - `title` (text) - Subtopic name
  - `theory_content` (text) - Rules and explanations
  - `examples` (jsonb) - Array of example sentences
  - `order_index` (integer) - Display order within topic
  - `created_at` (timestamptz)

  ### 3. `questions`
  Exercise questions for practice
  - `id` (uuid, primary key)
  - `subtopic_id` (uuid, foreign key to subtopics)
  - `question_text` (text) - The question
  - `correct_answer` (text) - Correct answer
  - `options` (jsonb) - Multiple choice options (if applicable)
  - `explanation` (text) - Why this is the correct answer
  - `difficulty_level` (integer) - 1-5 difficulty rating
  - `created_at` (timestamptz)

  ### 4. `user_progress`
  Track user progress per topic
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key to auth.users)
  - `topic_id` (uuid, foreign key to topics)
  - `is_unlocked` (boolean) - Whether topic is accessible
  - `accuracy_percentage` (numeric) - Current accuracy (0-100)
  - `total_questions_attempted` (integer)
  - `correct_answers` (integer)
  - `last_practiced_at` (timestamptz)
  - `created_at` (timestamptz)

  ### 5. `user_answers`
  Track individual question attempts
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key to auth.users)
  - `question_id` (uuid, foreign key to questions)
  - `user_answer` (text) - User's answer
  - `is_correct` (boolean) - Whether answer was correct
  - `attempted_at` (timestamptz)

  ### 6. `weak_concepts`
  Track concepts user struggles with
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key to auth.users)
  - `subtopic_id` (uuid, foreign key to subtopics)
  - `error_count` (integer) - Number of mistakes
  - `last_error_at` (timestamptz)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Users can only access their own progress and answers
  - Topics, subtopics, and questions are readable by all authenticated users
  - Only authenticated users can practice and track progress
*/

-- Create topics table
CREATE TABLE IF NOT EXISTS topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create subtopics table
CREATE TABLE IF NOT EXISTS subtopics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id uuid REFERENCES topics(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  theory_content text NOT NULL,
  examples jsonb DEFAULT '[]'::jsonb,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subtopic_id uuid REFERENCES subtopics(id) ON DELETE CASCADE NOT NULL,
  question_text text NOT NULL,
  correct_answer text NOT NULL,
  options jsonb DEFAULT '[]'::jsonb,
  explanation text NOT NULL,
  difficulty_level integer DEFAULT 1 CHECK (difficulty_level >= 1 AND difficulty_level <= 5),
  created_at timestamptz DEFAULT now()
);

-- Create user_progress table
CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  topic_id uuid REFERENCES topics(id) ON DELETE CASCADE NOT NULL,
  is_unlocked boolean DEFAULT false,
  accuracy_percentage numeric(5,2) DEFAULT 0,
  total_questions_attempted integer DEFAULT 0,
  correct_answers integer DEFAULT 0,
  last_practiced_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, topic_id)
);

-- Create user_answers table
CREATE TABLE IF NOT EXISTS user_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
  user_answer text NOT NULL,
  is_correct boolean NOT NULL,
  attempted_at timestamptz DEFAULT now()
);

-- Create weak_concepts table
CREATE TABLE IF NOT EXISTS weak_concepts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subtopic_id uuid REFERENCES subtopics(id) ON DELETE CASCADE NOT NULL,
  error_count integer DEFAULT 1,
  last_error_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, subtopic_id)
);

-- Enable RLS
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE subtopics ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE weak_concepts ENABLE ROW LEVEL SECURITY;

-- Policies for topics (readable by authenticated users)
CREATE POLICY "Topics are viewable by authenticated users"
  ON topics FOR SELECT
  TO authenticated
  USING (true);

-- Policies for subtopics (readable by authenticated users)
CREATE POLICY "Subtopics are viewable by authenticated users"
  ON subtopics FOR SELECT
  TO authenticated
  USING (true);

-- Policies for questions (readable by authenticated users)
CREATE POLICY "Questions are viewable by authenticated users"
  ON questions FOR SELECT
  TO authenticated
  USING (true);

-- Policies for user_progress
CREATE POLICY "Users can view own progress"
  ON user_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
  ON user_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
  ON user_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policies for user_answers
CREATE POLICY "Users can view own answers"
  ON user_answers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own answers"
  ON user_answers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policies for weak_concepts
CREATE POLICY "Users can view own weak concepts"
  ON weak_concepts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own weak concepts"
  ON weak_concepts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own weak concepts"
  ON weak_concepts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Insert sample grammar topics
INSERT INTO topics (title, description, order_index) VALUES
  ('Tenses', 'Master past, present, and future verb forms', 1),
  ('Articles', 'Learn when to use a, an, and the', 2),
  ('Subject-Verb Agreement', 'Match subjects with correct verb forms', 3),
  ('Pronouns', 'Use pronouns correctly in sentences', 4),
  ('Prepositions', 'Master in, on, at, and other prepositions', 5),
  ('Adjectives & Adverbs', 'Modify nouns and verbs correctly', 6),
  ('Conjunctions', 'Connect words and clauses properly', 7),
  ('Sentence Structure', 'Build grammatically correct sentences', 8)
ON CONFLICT DO NOTHING;

-- Insert sample subtopics for Tenses
INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Present Simple',
  'The present simple is used for habits, general truths, and routines. Form: Subject + base verb (+ s/es for third person singular). Use it for actions that happen regularly or facts that are always true.',
  '[{"sentence": "I study English every day.", "explanation": "Regular habit"}, {"sentence": "The sun rises in the east.", "explanation": "General truth"}, {"sentence": "She works at a bank.", "explanation": "Current fact"}]'::jsonb,
  1
FROM topics WHERE title = 'Tenses'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Present Continuous',
  'The present continuous is used for actions happening now or temporary situations. Form: Subject + am/is/are + verb-ing. Use it for actions in progress at the moment of speaking.',
  '[{"sentence": "I am studying right now.", "explanation": "Action happening now"}, {"sentence": "They are working on a project this week.", "explanation": "Temporary situation"}, {"sentence": "She is learning Spanish.", "explanation": "Ongoing process"}]'::jsonb,
  2
FROM topics WHERE title = 'Tenses'
ON CONFLICT DO NOTHING;

-- Insert sample subtopics for Articles
INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Indefinite Articles (a/an)',
  'Use "a" before consonant sounds and "an" before vowel sounds. Indefinite articles refer to non-specific items. Use them when mentioning something for the first time or talking about one of many.',
  '[{"sentence": "I saw a dog in the park.", "explanation": "First mention, consonant sound"}, {"sentence": "She is an engineer.", "explanation": "Profession, vowel sound"}, {"sentence": "He needs an hour to finish.", "explanation": "Silent h, vowel sound"}]'::jsonb,
  1
FROM topics WHERE title = 'Articles'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Definite Article (the)',
  'Use "the" when referring to specific items that both speaker and listener know about. Also use with unique objects, superlatives, and when something is mentioned for the second time.',
  '[{"sentence": "The dog I saw yesterday was friendly.", "explanation": "Specific dog"}, {"sentence": "The sun is bright today.", "explanation": "Unique object"}, {"sentence": "She is the best student.", "explanation": "Superlative"}]'::jsonb,
  2
FROM topics WHERE title = 'Articles'
ON CONFLICT DO NOTHING;

-- Insert sample questions for Present Simple
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She _____ to school every day.',
  'goes',
  '["go", "goes", "going", "gone"]'::jsonb,
  'With third person singular subjects (he, she, it), we add -s or -es to the base verb in present simple.',
  1
FROM subtopics WHERE title = 'Present Simple'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'They _____ English at home.',
  'speak',
  '["speak", "speaks", "speaking", "spoke"]'::jsonb,
  'With plural subjects (they, we), we use the base form of the verb without adding -s.',
  1
FROM subtopics WHERE title = 'Present Simple'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'Water _____ at 100 degrees Celsius.',
  'boils',
  '["boil", "boils", "boiling", "boiled"]'::jsonb,
  'For general truths and scientific facts, we use present simple. Water is singular, so the verb takes -s.',
  2
FROM subtopics WHERE title = 'Present Simple'
ON CONFLICT DO NOTHING;

-- Insert sample questions for Articles
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'I need _____ pen to write.',
  'a',
  '["a", "an", "the", "no article"]'::jsonb,
  'Use "a" before consonant sounds. This is any pen, not a specific one, and "pen" starts with consonant sound /p/.',
  1
FROM subtopics WHERE title = 'Indefinite Articles (a/an)'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She is _____ honest person.',
  'an',
  '["a", "an", "the", "no article"]'::jsonb,
  'Use "an" before vowel sounds. "Honest" starts with a silent h, so it has a vowel sound /ɒ/.',
  2
FROM subtopics WHERE title = 'Indefinite Articles (a/an)'
ON CONFLICT DO NOTHING;