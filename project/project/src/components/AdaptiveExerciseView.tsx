import { useEffect, useState } from 'react';
import { supabase, Question, Topic, Subtopic } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle, XCircle, Trophy, ArrowRight, RotateCcw, Sparkles, AlertCircle, Target } from 'lucide-react';

interface ExerciseViewProps {
  topic: Topic;
  onComplete: () => void;
}

interface QuestionWithSubtopic extends Question {
  subtopic?: Subtopic;
}

interface WeakConceptTracker {
  subtopicId: string;
  errorCount: number;
  consecutiveCorrect: number;
  needsPractice: boolean;
}

export function AdaptiveExerciseView({ topic, onComplete }: ExerciseViewProps) {
  const [questions, setQuestions] = useState<QuestionWithSubtopic[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [weakConcepts, setWeakConcepts] = useState<Map<string, WeakConceptTracker>>(new Map());
  const [needsMorePractice, setNeedsMorePractice] = useState(false);
  const [practiceMessage, setPracticeMessage] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadQuestions();
  }, [topic.id]);

  const loadQuestions = async () => {
    setLoading(true);

    const { data: subtopicsData } = await supabase
      .from('subtopics')
      .select('*')
      .eq('topic_id', topic.id);

    if (!subtopicsData) return;

    const subtopicIds = subtopicsData.map(s => s.id);

    const { data: weakConceptsData } = await supabase
      .from('weak_concepts')
      .select('subtopic_id, error_count')
      .eq('user_id', user?.id || '')
      .in('subtopic_id', subtopicIds)
      .order('error_count', { ascending: false })
      .limit(3);

    let questionsData: Question[] = [];

    if (weakConceptsData && weakConceptsData.length > 0) {
      const weakSubtopicIds = weakConceptsData.map(w => w.subtopic_id);
      const { data: weakQuestions } = await supabase
        .from('questions')
        .select('*')
        .in('subtopic_id', weakSubtopicIds)
        .limit(7);

      if (weakQuestions) questionsData = [...weakQuestions];
    }

    const remainingCount = 10 - questionsData.length;
    if (remainingCount > 0) {
      const { data: regularQuestions } = await supabase
        .from('questions')
        .select('*')
        .in('subtopic_id', subtopicIds)
        .limit(remainingCount);

      if (regularQuestions) {
        questionsData = [...questionsData, ...regularQuestions];
      }
    }

    const { data: unlockedTopics } = await supabase
      .from('user_progress')
      .select('topic_id')
      .eq('user_id', user?.id || '')
      .eq('is_unlocked', true)
      .neq('topic_id', topic.id);

    if (unlockedTopics && unlockedTopics.length > 0) {
      const previousTopicIds = unlockedTopics.map(t => t.topic_id);
      const { data: previousSubtopics } = await supabase
        .from('subtopics')
        .select('id')
        .in('topic_id', previousTopicIds);

      if (previousSubtopics) {
        const previousSubtopicIds = previousSubtopics.map(s => s.id);
        const { data: mixedQuestions } = await supabase
          .from('questions')
          .select('*')
          .in('subtopic_id', previousSubtopicIds)
          .limit(1);

        if (mixedQuestions && mixedQuestions.length > 0) {
          questionsData.push(mixedQuestions[0]);
        }
      }
    }

    questionsData.sort(() => Math.random() - 0.5);

    const questionsWithSubtopics = await Promise.all(
      questionsData.map(async (q) => {
        const { data: subtopic } = await supabase
          .from('subtopics')
          .select('*')
          .eq('id', q.subtopic_id)
          .maybeSingle();
        return { ...q, subtopic: subtopic || undefined };
      })
    );

    setQuestions(questionsWithSubtopics);
    setLoading(false);
  };

  const loadSimilarQuestion = async (subtopicId: string) => {
    const { data } = await supabase
      .from('questions')
      .select('*')
      .eq('subtopic_id', subtopicId)
      .limit(5);

    if (data && data.length > 0) {
      const randomQuestion = data[Math.floor(Math.random() * data.length)];
      const { data: subtopic } = await supabase
        .from('subtopics')
        .select('*')
        .eq('id', randomQuestion.subtopic_id)
        .maybeSingle();

      return { ...randomQuestion, subtopic: subtopic || undefined };
    }
    return null;
  };

  const handleSubmit = async () => {
    if (!selectedAnswer || !user) return;

    const question = questions[currentIndex];
    const correct = selectedAnswer === question.correct_answer;
    setIsCorrect(correct);
    setShowResult(true);

    await supabase.from('user_answers').insert({
      user_id: user.id,
      question_id: question.id,
      user_answer: selectedAnswer,
      is_correct: correct
    });

    if (!correct && question.subtopic_id) {
      const tracker = weakConcepts.get(question.subtopic_id) || {
        subtopicId: question.subtopic_id,
        errorCount: 0,
        consecutiveCorrect: 0,
        needsPractice: false
      };

      tracker.errorCount++;
      tracker.consecutiveCorrect = 0;
      tracker.needsPractice = true;
      weakConcepts.set(question.subtopic_id, tracker);

      const { data: existing } = await supabase
        .from('weak_concepts')
        .select('*')
        .eq('user_id', user.id)
        .eq('subtopic_id', question.subtopic_id)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('weak_concepts')
          .update({
            error_count: existing.error_count + 1,
            last_error_at: new Date().toISOString()
          })
          .eq('id', existing.id);
      } else {
        await supabase.from('weak_concepts').insert({
          user_id: user.id,
          subtopic_id: question.subtopic_id,
          error_count: 1
        });
      }

      setNeedsMorePractice(true);
      setPracticeMessage(`You need to practice this concept. Answer 5 similar questions correctly to continue.`);
    } else if (correct && question.subtopic_id) {
      const tracker = weakConcepts.get(question.subtopic_id);
      if (tracker && tracker.needsPractice) {
        tracker.consecutiveCorrect++;
        if (tracker.consecutiveCorrect >= 5) {
          tracker.needsPractice = false;
          setNeedsMorePractice(false);
          setPracticeMessage('Great job! You have mastered this concept!');
        } else {
          setPracticeMessage(`Good! ${5 - tracker.consecutiveCorrect} more correct answers needed.`);
        }
        weakConcepts.set(question.subtopic_id, tracker);
      }
    }
  };

  const handleNext = async () => {
    const question = questions[currentIndex];

    if (!isCorrect) {
      setShowResult(false);
      setSelectedAnswer('');

      const tracker = weakConcepts.get(question.subtopic_id!);
      if (tracker && tracker.needsPractice && tracker.consecutiveCorrect < 5) {
        const similarQuestion = await loadSimilarQuestion(question.subtopic_id!);
        if (similarQuestion) {
          const newQuestions = [...questions];
          newQuestions.splice(currentIndex + 1, 0, similarQuestion);
          setQuestions(newQuestions);
        }
      }
      return;
    }

    const newScore = {
      correct: score.correct + (isCorrect ? 1 : 0),
      total: score.total + 1
    };
    setScore(newScore);

    if (currentIndex === questions.length - 1) {
      await updateProgress(newScore);
      setCompleted(true);
    } else {
      const tracker = weakConcepts.get(question.subtopic_id!);
      if (tracker && tracker.needsPractice && tracker.consecutiveCorrect < 5) {
        const similarQuestion = await loadSimilarQuestion(question.subtopic_id!);
        if (similarQuestion) {
          const newQuestions = [...questions];
          newQuestions.splice(currentIndex + 1, 0, similarQuestion);
          setQuestions(newQuestions);
        }
      }

      setShowResult(false);
      setSelectedAnswer('');
      setCurrentIndex(currentIndex + 1);
      setNeedsMorePractice(false);
      setPracticeMessage('');
    }
  };

  const updateProgress = async (finalScore: { correct: number; total: number }) => {
    if (!user) return;

    const accuracy = (finalScore.correct / finalScore.total) * 100;

    const { data: existing } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('topic_id', topic.id)
      .maybeSingle();

    if (existing) {
      const totalAttempts = existing.total_questions_attempted + finalScore.total;
      const totalCorrect = existing.correct_answers + finalScore.correct;
      const overallAccuracy = (totalCorrect / totalAttempts) * 100;

      await supabase
        .from('user_progress')
        .update({
          accuracy_percentage: overallAccuracy,
          total_questions_attempted: totalAttempts,
          correct_answers: totalCorrect,
          last_practiced_at: new Date().toISOString()
        })
        .eq('id', existing.id);

      if (overallAccuracy >= 85) {
        const { data: allTopics } = await supabase
          .from('topics')
          .select('id, order_index')
          .order('order_index');

        if (allTopics) {
          const currentTopicIndex = allTopics.findIndex(t => t.id === topic.id);
          if (currentTopicIndex < allTopics.length - 1) {
            const nextTopic = allTopics[currentTopicIndex + 1];

            const { data: nextProgress } = await supabase
              .from('user_progress')
              .select('*')
              .eq('user_id', user.id)
              .eq('topic_id', nextTopic.id)
              .maybeSingle();

            if (!nextProgress) {
              await supabase.from('user_progress').insert({
                user_id: user.id,
                topic_id: nextTopic.id,
                is_unlocked: true
              });
            } else if (!nextProgress.is_unlocked) {
              await supabase
                .from('user_progress')
                .update({ is_unlocked: true })
                .eq('id', nextProgress.id);
            }
          }
        }
      }
    } else {
      await supabase.from('user_progress').insert({
        user_id: user.id,
        topic_id: topic.id,
        is_unlocked: true,
        accuracy_percentage: accuracy,
        total_questions_attempted: finalScore.total,
        correct_answers: finalScore.correct,
        last_practiced_at: new Date().toISOString()
      });
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setScore({ correct: 0, total: 0 });
    setCompleted(false);
    setWeakConcepts(new Map());
    setNeedsMorePractice(false);
    setPracticeMessage('');
    loadQuestions();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (completed) {
    const accuracy = (score.correct / score.total) * 100;
    const passed = accuracy >= 85;

    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-xl p-8 text-center border border-purple-100">
          <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${
            passed ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gray-200'
          }`}>
            <Trophy className={`w-16 h-16 ${passed ? 'text-white' : 'text-gray-400'}`} />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            {passed ? 'Congratulations!' : 'Good Effort!'}
          </h2>
          <p className="text-xl text-gray-600 mb-6">
            You scored {score.correct} out of {score.total}
          </p>
          <div className={`text-5xl font-bold mb-6 ${
            passed ? 'bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent' : 'text-orange-600'
          }`}>
            {Math.round(accuracy)}%
          </div>
          {passed ? (
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 mb-8">
              <div className="flex items-center justify-center mb-2">
                <Sparkles className="w-5 h-5 text-green-600 mr-2" />
                <p className="text-green-700 font-semibold">
                  Excellent! Next topic unlocked!
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4 mb-8">
              <p className="text-orange-700 font-semibold">
                Keep practicing to reach 85% and unlock the next topic!
              </p>
            </div>
          )}
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRetry}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105 shadow-lg"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Practice Again</span>
            </button>
            <button
              onClick={onComplete}
              className="bg-white border-2 border-gray-300 text-gray-800 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
            >
              Back to Topics
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentIndex];

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-xl p-8 border border-purple-100">
        <div className="flex justify-between items-center mb-6">
          <div className="text-sm font-semibold text-gray-700 bg-gray-100 px-4 py-2 rounded-full">
            Question {currentIndex + 1} of {questions.length}
          </div>
          <div className="text-sm font-semibold text-purple-700 bg-purple-100 px-4 py-2 rounded-full">
            Score: {score.correct}/{score.total}
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-3 mb-8">
          <div
            className="bg-gradient-to-r from-purple-600 to-pink-600 h-3 rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          ></div>
        </div>

        {needsMorePractice && practiceMessage && (
          <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4 mb-6 flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-orange-800 font-semibold mb-1">Adaptive Learning Active</p>
              <p className="text-orange-700 text-sm">{practiceMessage}</p>
            </div>
          </div>
        )}

        {question.subtopic && (
          <div className="text-sm font-medium text-purple-600 mb-4 inline-block bg-purple-50 px-3 py-1 rounded-full">
            {question.subtopic.title}
          </div>
        )}

        <h3 className="text-2xl font-bold text-gray-800 mb-6">
          {question.question_text}
        </h3>

        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => !showResult && setSelectedAnswer(option)}
              disabled={showResult}
              className={`
                w-full text-left p-4 rounded-xl border-2 transition font-medium transform hover:scale-[1.02]
                ${showResult
                  ? option === question.correct_answer
                    ? 'border-green-500 bg-green-50 shadow-md'
                    : option === selectedAnswer
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 bg-gray-50'
                  : selectedAnswer === option
                  ? 'border-purple-500 bg-purple-50 shadow-md'
                  : 'border-gray-300 hover:border-purple-300 hover:bg-purple-50/30'
                }
              `}
            >
              {option}
            </button>
          ))}
        </div>

        {showResult && (
          <div className={`p-5 rounded-xl mb-6 border-2 ${
            isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center mb-2">
              {isCorrect ? (
                <CheckCircle className="w-6 h-6 text-green-600 mr-2" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600 mr-2" />
              )}
              <span className={`font-bold text-lg ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                {isCorrect ? 'Correct!' : 'Incorrect - Try again!'}
              </span>
            </div>
            <p className="text-gray-700 leading-relaxed">{question.explanation}</p>
          </div>
        )}

        <div className="flex justify-end">
          {!showResult ? (
            <button
              onClick={handleSubmit}
              disabled={!selectedAnswer}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              <span>Submit Answer</span>
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={!isCorrect}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{!isCorrect ? 'Must answer correctly to continue' : currentIndex < questions.length - 1 ? 'Next Question' : 'See Results'}</span>
              {isCorrect && <ArrowRight className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
