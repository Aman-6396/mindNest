/*
  # Enhanced Grammar Learning Platform Schema with Chapters and Subtopic Unlocking

  ## Changes Made
  1. Added chapter-based organization (topics -> chapters -> subtopics)
  2. Added subtopic progress tracking with unlocking mechanism
  3. Added similar_questions table for adaptive practice
  4. Modified user_progress to support both chapter and subtopic-level tracking
  
  ## New Structure
  - Topics contain Chapters (chapters are always unlocked)
  - Chapters contain Subtopics (subtopics are locked until previous test passes with 85%)
  - Questions are linked to subtopics
  - Similar questions are generated/stored for adaptive practice
*/

-- Create chapters table (renamed from topics, chapters are always unlocked)
CREATE TABLE IF NOT EXISTS chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  subject text DEFAULT 'grammar',
  order_index integer NOT NULL DEFAULT 0,
  is_always_unlocked boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create subtopics table with unlocking mechanism
CREATE TABLE IF NOT EXISTS subtopics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid REFERENCES chapters(id) ON DELETE CASCADE NOT NULL,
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

-- Create similar_questions table for adaptive learning
CREATE TABLE IF NOT EXISTS similar_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original_question_id uuid REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
  question_text text NOT NULL,
  correct_answer text NOT NULL,
  options jsonb DEFAULT '[]'::jsonb,
  explanation text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create subtopic_progress table (tracks individual subtopic completion)
CREATE TABLE IF NOT EXISTS subtopic_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subtopic_id uuid REFERENCES subtopics(id) ON DELETE CASCADE NOT NULL,
  is_unlocked boolean DEFAULT false,
  accuracy_percentage numeric(5,2) DEFAULT 0,
  total_questions_attempted integer DEFAULT 0,
  correct_answers integer DEFAULT 0,
  last_practiced_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, subtopic_id)
);

-- Create user_progress table (chapter-level tracking)
CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  chapter_id uuid REFERENCES chapters(id) ON DELETE CASCADE NOT NULL,
  is_unlocked boolean DEFAULT false,
  total_subtopics integer DEFAULT 0,
  completed_subtopics integer DEFAULT 0,
  overall_accuracy numeric(5,2) DEFAULT 0,
  last_practiced_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, chapter_id)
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
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE subtopics ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE similar_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subtopic_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE weak_concepts ENABLE ROW LEVEL SECURITY;

-- Policies for chapters (readable by authenticated users)
CREATE POLICY "Chapters are viewable by authenticated users"
  ON chapters FOR SELECT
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

-- Policies for similar_questions
CREATE POLICY "Similar questions are viewable by authenticated users"
  ON similar_questions FOR SELECT
  TO authenticated
  USING (true);

-- Policies for subtopic_progress
CREATE POLICY "Users can view own subtopic progress"
  ON subtopic_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subtopic progress"
  ON subtopic_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subtopic progress"
  ON subtopic_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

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

-- Insert sample grammar chapters
INSERT INTO chapters (title, description, subject, order_index, is_always_unlocked) VALUES
  ('Tenses', 'Master past, present, and future verb forms', 'grammar', 1, true),
  ('Articles', 'Learn when to use a, an, and the', 'grammar', 2, true),
  ('Subject-Verb Agreement', 'Match subjects with correct verb forms', 'grammar', 3, true),
  ('Pronouns', 'Use pronouns correctly in sentences', 'grammar', 4, true),
  ('Prepositions', 'Master in, on, at, and other prepositions', 'grammar', 5, true)
ON CONFLICT DO NOTHING;

-- Insert subtopics for Tenses chapter
INSERT INTO subtopics (chapter_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Present Simple',
  'The present simple is used for habits, general truths, and routines. Form: Subject + base verb (+ s/es for third person singular).',
  '[{"sentence": "I study English every day.", "explanation": "Regular habit"}, {"sentence": "The sun rises in the east.", "explanation": "General truth"}]'::jsonb,
  1
FROM chapters WHERE title = 'Tenses'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (chapter_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Present Continuous',
  'The present continuous is used for actions happening now or temporary situations. Form: Subject + am/is/are + verb-ing.',
  '[{"sentence": "I am studying right now.", "explanation": "Action happening now"}, {"sentence": "They are working on a project.", "explanation": "Temporary situation"}]'::jsonb,
  2
FROM chapters WHERE title = 'Tenses'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (chapter_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Past Simple',
  'The past simple is used for completed actions in the past. Form: Subject + verb-ed or irregular past form.',
  '[{"sentence": "I visited Paris last year.", "explanation": "Completed past action"}, {"sentence": "She wrote a book.", "explanation": "Irregular past"}]'::jsonb,
  3
FROM chapters WHERE title = 'Tenses'
ON CONFLICT DO NOTHING;

-- Insert sample questions
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She _____ to school every day.',
  'goes',
  '["go", "goes", "going", "gone"]'::jsonb,
  'With third person singular (she), we add -s to the base verb in present simple.',
  1
FROM subtopics WHERE title = 'Present Simple' LIMIT 1
ON CONFLICT DO NOTHING;

-- Insert similar questions for adaptive practice
INSERT INTO similar_questions (original_question_id, question_text, correct_answer, options, explanation)
SELECT 
  q.id,
  'He _____ his homework after school.',
  'does',
  '["do", "does", "doing", "done"]'::jsonb,
  'With third person singular (he), we add -s/-es to the base verb.'
FROM questions q
JOIN subtopics s ON q.subtopic_id = s.id
WHERE s.title = 'Present Simple' LIMIT 1
ON CONFLICT DO NOTHING;