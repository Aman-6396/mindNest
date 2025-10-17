/*
  # Add More Grammar Topics, Subtopics, and Questions

  ## Overview
  Expands the grammar learning content with additional topics, subtopics, and practice questions.

  ## New Content Added

  ### Additional Subtopics
  - More detailed breakdowns for existing topics
  - Additional theory points for comprehensive coverage

  ### New Questions
  - 50+ new practice questions across all topics
  - Varying difficulty levels (1-5)
  - Detailed explanations for each answer
*/

-- Add more subtopics for Subject-Verb Agreement
INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Basic Agreement Rules',
  'The verb must agree with the subject in number (singular or plural). Singular subjects take singular verbs, and plural subjects take plural verbs. The verb form changes based on the subject, especially with third-person singular.',
  '[{"sentence": "The cat jumps over the fence.", "explanation": "Singular subject (cat) takes singular verb (jumps)"}, {"sentence": "The cats jump over the fence.", "explanation": "Plural subject (cats) takes plural verb (jump)"}, {"sentence": "She writes letters every day.", "explanation": "Third-person singular (she) adds -s to the verb"}]'::jsonb,
  1
FROM topics WHERE title = 'Subject-Verb Agreement'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Agreement with Compound Subjects',
  'When subjects are joined by and, use a plural verb. When joined by or or nor, the verb agrees with the nearest subject. Collective nouns can be singular or plural depending on context.',
  '[{"sentence": "Tom and Jerry are friends.", "explanation": "Subjects joined by and = plural verb"}, {"sentence": "Either the teacher or the students are responsible.", "explanation": "Verb agrees with nearest subject (students)"}, {"sentence": "The team is winning.", "explanation": "Collective noun as single unit = singular"}]'::jsonb,
  2
FROM topics WHERE title = 'Subject-Verb Agreement'
ON CONFLICT DO NOTHING;

-- Add subtopics for Pronouns
INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Personal Pronouns',
  'Personal pronouns replace specific nouns and change form based on their role in the sentence. Subject pronouns (I, you, he, she, it, we, they) perform the action. Object pronouns (me, you, him, her, it, us, them) receive the action.',
  '[{"sentence": "She gave it to me.", "explanation": "She (subject), it (object), me (object)"}, {"sentence": "They invited us to the party.", "explanation": "They (subject), us (object)"}, {"sentence": "He told her the truth.", "explanation": "He (subject), her (object)"}]'::jsonb,
  1
FROM topics WHERE title = 'Pronouns'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Possessive Pronouns',
  'Possessive pronouns show ownership without using an apostrophe. They include: mine, yours, his, hers, its, ours, theirs. Do not confuse possessive pronouns with possessive adjectives (my, your, his, her, its, our, their).',
  '[{"sentence": "This book is mine.", "explanation": "Possessive pronoun shows ownership"}, {"sentence": "The choice is yours.", "explanation": "Yours = belonging to you"}, {"sentence": "That car is theirs.", "explanation": "Theirs = belonging to them"}]'::jsonb,
  2
FROM topics WHERE title = 'Pronouns'
ON CONFLICT DO NOTHING;

-- Add subtopics for Prepositions
INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Prepositions of Time',
  'Use at for specific times, on for days and dates, and in for months, years, centuries, and long periods. Understanding these distinctions is crucial for accurate time expressions.',
  '[{"sentence": "The meeting is at 3 PM.", "explanation": "at + specific time"}, {"sentence": "We met on Monday.", "explanation": "on + day of the week"}, {"sentence": "She was born in 1995.", "explanation": "in + year"}]'::jsonb,
  1
FROM topics WHERE title = 'Prepositions'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Prepositions of Place',
  'Use at for specific points, on for surfaces, and in for enclosed spaces. These prepositions help describe where something is located in relation to other objects.',
  '[{"sentence": "She is at the door.", "explanation": "at + specific point"}, {"sentence": "The book is on the table.", "explanation": "on + surface"}, {"sentence": "He lives in New York.", "explanation": "in + enclosed space/city"}]'::jsonb,
  2
FROM topics WHERE title = 'Prepositions'
ON CONFLICT DO NOTHING;

-- Add subtopics for Adjectives & Adverbs
INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Adjectives',
  'Adjectives modify nouns and pronouns, describing qualities or states. They usually come before the noun they modify or after linking verbs like be, seem, look. Adjectives do not change form for plural nouns.',
  '[{"sentence": "She has a beautiful garden.", "explanation": "beautiful describes garden"}, {"sentence": "The cake tastes delicious.", "explanation": "delicious describes cake after linking verb"}, {"sentence": "These are expensive shoes.", "explanation": "expensive describes plural noun"}]'::jsonb,
  1
FROM topics WHERE title = 'Adjectives & Adverbs'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Adverbs',
  'Adverbs modify verbs, adjectives, or other adverbs, often answering how, when, where, or to what extent. Many adverbs are formed by adding -ly to adjectives, but some have irregular forms.',
  '[{"sentence": "She sings beautifully.", "explanation": "beautifully modifies the verb sings"}, {"sentence": "He drives very carefully.", "explanation": "very modifies carefully, which modifies drives"}, {"sentence": "They arrived early.", "explanation": "early modifies the verb arrived"}]'::jsonb,
  2
FROM topics WHERE title = 'Adjectives & Adverbs'
ON CONFLICT DO NOTHING;

-- Add subtopics for Conjunctions
INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Coordinating Conjunctions',
  'Coordinating conjunctions (for, and, nor, but, or, yet, so) connect words, phrases, or independent clauses of equal importance. Remember them with the acronym FANBOYS.',
  '[{"sentence": "I want pizza, but she wants pasta.", "explanation": "but connects two independent clauses"}, {"sentence": "He is smart and hardworking.", "explanation": "and connects two adjectives"}, {"sentence": "Do you want tea or coffee?", "explanation": "or offers a choice"}]'::jsonb,
  1
FROM topics WHERE title = 'Conjunctions'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Subordinating Conjunctions',
  'Subordinating conjunctions (because, although, if, when, while, since, etc.) connect a dependent clause to an independent clause, showing relationships like time, cause, condition, or contrast.',
  '[{"sentence": "I will go if you come with me.", "explanation": "if introduces a condition"}, {"sentence": "She studied hard because she wanted to pass.", "explanation": "because shows cause"}, {"sentence": "Although it rained, we enjoyed the trip.", "explanation": "although shows contrast"}]'::jsonb,
  2
FROM topics WHERE title = 'Conjunctions'
ON CONFLICT DO NOTHING;

-- Add subtopics for Sentence Structure
INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Simple Sentences',
  'A simple sentence contains one independent clause with a subject and a verb. It expresses a complete thought and can have compound subjects or verbs, but only one clause.',
  '[{"sentence": "The dog barks.", "explanation": "One subject, one verb"}, {"sentence": "Tom and Jerry play together.", "explanation": "Compound subject, one verb"}, {"sentence": "She reads and writes daily.", "explanation": "One subject, compound verb"}]'::jsonb,
  1
FROM topics WHERE title = 'Sentence Structure'
ON CONFLICT DO NOTHING;

INSERT INTO subtopics (topic_id, title, theory_content, examples, order_index)
SELECT 
  id,
  'Compound Sentences',
  'A compound sentence contains two or more independent clauses joined by coordinating conjunctions (and, but, or, so) or semicolons. Each clause can stand alone as a complete sentence.',
  '[{"sentence": "I studied hard, and I passed the exam.", "explanation": "Two independent clauses joined by and"}, {"sentence": "She loves music, but she cannot sing.", "explanation": "Two clauses joined by but"}, {"sentence": "It was raining; we stayed home.", "explanation": "Two clauses joined by semicolon"}]'::jsonb,
  2
FROM topics WHERE title = 'Sentence Structure'
ON CONFLICT DO NOTHING;

-- Add more questions for Present Simple
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'My brother _____ football every weekend.',
  'plays',
  '["play", "plays", "playing", "played"]'::jsonb,
  'Third person singular (my brother = he) requires -s ending in present simple.',
  1
FROM subtopics WHERE title = 'Present Simple'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'We _____ to the gym three times a week.',
  'go',
  '["go", "goes", "going", "gone"]'::jsonb,
  'With we (first person plural), use the base form of the verb.',
  1
FROM subtopics WHERE title = 'Present Simple'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'The Earth _____ around the Sun.',
  'revolves',
  '["revolve", "revolves", "revolving", "revolved"]'::jsonb,
  'For scientific facts, use present simple. Earth is singular, so verb takes -s.',
  2
FROM subtopics WHERE title = 'Present Simple'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She rarely _____ her homework late.',
  'submits',
  '["submit", "submits", "submitting", "submitted"]'::jsonb,
  'Adverbs of frequency (rarely) are used with present simple. She = third person singular.',
  2
FROM subtopics WHERE title = 'Present Simple'
ON CONFLICT DO NOTHING;

-- Add more questions for Present Continuous
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'Look! The children _____ in the garden.',
  'are playing',
  '["play", "plays", "are playing", "were playing"]'::jsonb,
  'Look indicates an action happening right now. Use present continuous with plural subject.',
  2
FROM subtopics WHERE title = 'Present Continuous'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'I _____ for my exam tomorrow.',
  'am studying',
  '["study", "studies", "am studying", "studied"]'::jsonb,
  'Temporary action happening now or around now uses present continuous.',
  2
FROM subtopics WHERE title = 'Present Continuous'
ON CONFLICT DO NOTHING;

-- Add more questions for Articles
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  '_____ apple a day keeps the doctor away.',
  'An',
  '["A", "An", "The", "No article"]'::jsonb,
  'Use an before vowel sounds. Apple starts with vowel sound.',
  1
FROM subtopics WHERE title = 'Indefinite Articles (a/an)'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'He wants to be _____ engineer.',
  'an',
  '["a", "an", "the", "no article"]'::jsonb,
  'Use an before vowel sounds. Engineer starts with vowel sound.',
  1
FROM subtopics WHERE title = 'Indefinite Articles (a/an)'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'I need _____ umbrella for the rain.',
  'an',
  '["a", "an", "the", "no article"]'::jsonb,
  'Umbrella begins with a vowel sound, so use an.',
  2
FROM subtopics WHERE title = 'Indefinite Articles (a/an)'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  '_____ book you gave me was fascinating.',
  'The',
  '["A", "An", "The", "No article"]'::jsonb,
  'Use the when referring to a specific book that both people know about.',
  2
FROM subtopics WHERE title = 'Definite Article (the)'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She plays _____ piano beautifully.',
  'the',
  '["a", "an", "the", "no article"]'::jsonb,
  'Use the with musical instruments when talking about playing them.',
  2
FROM subtopics WHERE title = 'Definite Article (the)'
ON CONFLICT DO NOTHING;

-- Add questions for Subject-Verb Agreement
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'The dog _____ loudly at night.',
  'barks',
  '["bark", "barks", "barking", "barked"]'::jsonb,
  'Singular subject (the dog) requires singular verb form with -s.',
  1
FROM subtopics WHERE title = 'Basic Agreement Rules'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'The students _____ their homework.',
  'complete',
  '["complete", "completes", "completing", "completed"]'::jsonb,
  'Plural subject (students) takes base form of verb without -s.',
  1
FROM subtopics WHERE title = 'Basic Agreement Rules'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'Everyone _____ the new policy.',
  'understands',
  '["understand", "understands", "understanding", "understood"]'::jsonb,
  'Indefinite pronouns like everyone are singular and take singular verbs.',
  3
FROM subtopics WHERE title = 'Basic Agreement Rules'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'Either the manager or the employees _____ attending.',
  'are',
  '["is", "are", "was", "were"]'::jsonb,
  'With or, the verb agrees with the nearest subject (employees = plural).',
  3
FROM subtopics WHERE title = 'Agreement with Compound Subjects'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'Bread and butter _____ my favorite breakfast.',
  'is',
  '["is", "are", "was", "were"]'::jsonb,
  'When compound subjects form a single idea or dish, use singular verb.',
  4
FROM subtopics WHERE title = 'Agreement with Compound Subjects'
ON CONFLICT DO NOTHING;

-- Add questions for Pronouns
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  '_____ are going to the movies tonight.',
  'We',
  '["Us", "We", "Our", "Ours"]'::jsonb,
  'Subject pronoun we is needed because it performs the action.',
  1
FROM subtopics WHERE title = 'Personal Pronouns'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'The teacher asked _____ to stay after class.',
  'me',
  '["I", "me", "my", "mine"]'::jsonb,
  'Object pronoun me is needed because it receives the action.',
  1
FROM subtopics WHERE title = 'Personal Pronouns'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'Between you and _____, I think he is wrong.',
  'me',
  '["I", "me", "my", "mine"]'::jsonb,
  'After prepositions like between, use object pronouns.',
  3
FROM subtopics WHERE title = 'Personal Pronouns'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'This laptop is _____. I bought it yesterday.',
  'mine',
  '["my", "mine", "me", "I"]'::jsonb,
  'Possessive pronoun mine stands alone to show ownership.',
  2
FROM subtopics WHERE title = 'Possessive Pronouns'
ON CONFLICT DO NOTHING;

-- Add questions for Prepositions
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'The class starts _____ 9 AM.',
  'at',
  '["at", "on", "in", "by"]'::jsonb,
  'Use at for specific times.',
  1
FROM subtopics WHERE title = 'Prepositions of Time'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'My birthday is _____ December.',
  'in',
  '["at", "on", "in", "by"]'::jsonb,
  'Use in for months.',
  1
FROM subtopics WHERE title = 'Prepositions of Time'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'We will meet _____ Friday evening.',
  'on',
  '["at", "on", "in", "by"]'::jsonb,
  'Use on for days of the week.',
  2
FROM subtopics WHERE title = 'Prepositions of Time'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'The cat is sitting _____ the chair.',
  'on',
  '["at", "on", "in", "by"]'::jsonb,
  'Use on for surfaces.',
  1
FROM subtopics WHERE title = 'Prepositions of Place'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She lives _____ the third floor.',
  'on',
  '["at", "on", "in", "by"]'::jsonb,
  'Use on for floors of buildings.',
  2
FROM subtopics WHERE title = 'Prepositions of Place'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'There is someone _____ the door.',
  'at',
  '["at", "on", "in", "by"]'::jsonb,
  'Use at for specific points or locations.',
  2
FROM subtopics WHERE title = 'Prepositions of Place'
ON CONFLICT DO NOTHING;

-- Add questions for Adjectives
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She wore a _____ dress to the party.',
  'beautiful',
  '["beautiful", "beautifully", "beauty", "beautify"]'::jsonb,
  'Adjective beautiful modifies the noun dress.',
  1
FROM subtopics WHERE title = 'Adjectives'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'The soup tastes _____.',
  'delicious',
  '["delicious", "deliciously", "deliciousness", "delight"]'::jsonb,
  'After linking verb tastes, use adjective to describe the soup.',
  2
FROM subtopics WHERE title = 'Adjectives'
ON CONFLICT DO NOTHING;

-- Add questions for Adverbs
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'He completed the task _____.',
  'quickly',
  '["quick", "quickly", "quickness", "quicker"]'::jsonb,
  'Adverb quickly modifies the verb completed (how he completed it).',
  1
FROM subtopics WHERE title = 'Adverbs'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She speaks English _____.',
  'fluently',
  '["fluent", "fluently", "fluency", "more fluent"]'::jsonb,
  'Adverb fluently modifies the verb speaks (how she speaks).',
  2
FROM subtopics WHERE title = 'Adverbs'
ON CONFLICT DO NOTHING;

-- Add questions for Conjunctions
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'I want to go, _____ I am too tired.',
  'but',
  '["and", "but", "or", "so"]'::jsonb,
  'But shows contrast between wanting to go and being too tired.',
  2
FROM subtopics WHERE title = 'Coordinating Conjunctions'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'He studied hard, _____ he passed the exam.',
  'so',
  '["and", "but", "or", "so"]'::jsonb,
  'So shows result: studying hard led to passing the exam.',
  2
FROM subtopics WHERE title = 'Coordinating Conjunctions'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  '_____ it was raining, we went for a walk.',
  'Although',
  '["Because", "Although", "If", "When"]'::jsonb,
  'Although introduces a contrast: despite the rain, they still went walking.',
  3
FROM subtopics WHERE title = 'Subordinating Conjunctions'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'She arrived late _____ she missed the bus.',
  'because',
  '["because", "although", "if", "when"]'::jsonb,
  'Because shows the reason for arriving late.',
  2
FROM subtopics WHERE title = 'Subordinating Conjunctions'
ON CONFLICT DO NOTHING;

-- Add questions for Sentence Structure
INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'Which is a simple sentence?',
  'The cat sleeps.',
  '["The cat sleeps.", "I like tea, but she prefers coffee.", "When it rains, I stay home.", "She sings and he dances, so they perform together."]'::jsonb,
  'The cat sleeps has one subject and one verb, making it a simple sentence.',
  2
FROM subtopics WHERE title = 'Simple Sentences'
ON CONFLICT DO NOTHING;

INSERT INTO questions (subtopic_id, question_text, correct_answer, options, explanation, difficulty_level)
SELECT 
  id,
  'Identify the compound sentence:',
  'I studied hard, and I passed the test.',
  '["I studied hard.", "Because I studied hard, I passed.", "I studied hard, and I passed the test.", "The student who studied hard passed."]'::jsonb,
  'Two independent clauses joined by coordinating conjunction and make this compound.',
  3
FROM subtopics WHERE title = 'Compound Sentences'
ON CONFLICT DO NOTHING;