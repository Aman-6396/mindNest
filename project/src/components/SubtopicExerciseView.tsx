import { useEffect, useState } from 'react';
import { supabase, Question, Subtopic, SimilarQuestion } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle, XCircle, Trophy, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';

interface SubtopicExerciseViewProps {
  subtopic: Subtopic;
  onComplete: () => void;
}

export function SubtopicExerciseView({ subtopic, onComplete }: SubtopicExerciseViewProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [similarQuestions, setSimilarQuestions] = useState<{ [key: string]: SimilarQuestion[] }>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [mistakeCount, setMistakeCount] = useState<{ [key: string]: number }>({});
  const { user } = useAuth();

  useEffect(() => {
    loadQuestions();
  }, [subtopic.id]);

  const loadQuestions = async () => {
    setLoading(true);

    const { data: questionsData } = await supabase
      .from('questions')
      .select('*')
      .eq('subtopic_id', subtopic.id)
      .limit(10);

    if (questionsData) {
      setQuestions(questionsData);

      for (const question of questionsData) {
        const { data: similarData } = await supabase
          .from('similar_questions')
          .select('*')
          .eq('original_question_id', question.id)
          .limit(5);

        if (similarData) {
          setSimilarQuestions(prev => ({
            ...prev,
            [question.id]: similarData
          }));
        }
      }
    }

    setLoading(false);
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

    const newScore = {
      correct: score.correct + (correct ? 1 : 0),
      total: score.total + 1
    };
    setScore(newScore);

    if (!correct) {
      const currentMistakes = mistakeCount[question.id] || 0;
      setMistakeCount(prev => ({
        ...prev,
        [question.id]: currentMistakes + 1
      }));

      await supabase
        .from('weak_concepts')
        .upsert({
          user_id: user.id,
          subtopic_id: question.subtopic_id,
          error_count: currentMistakes + 1,
          last_error_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,subtopic_id'
        });

      if (similarQuestions[question.id] && similarQuestions[question.id].length > 0) {
        const availableSimilar = similarQuestions[question.id].slice(0, Math.min(5, similarQuestions[question.id].length));
        const similarAsQuestions: Question[] = availableSimilar.map(sq => ({
          id: sq.id,
          subtopic_id: question.subtopic_id,
          question_text: sq.question_text,
          correct_answer: sq.correct_answer,
          options: sq.options,
          explanation: sq.explanation,
          difficulty_level: 1
        }));

        setQuestions(prev => {
          const newQuestions = [...prev];
          newQuestions.splice(currentIndex + 1, 0, ...similarAsQuestions);
          return newQuestions;
        });
      }
    }

    if (currentIndex === questions.length - 1) {
      await updateProgress(newScore);
      setCompleted(true);
    }
  };

  const updateProgress = async (finalScore: { correct: number; total: number }) => {
    if (!user) return;

    const accuracy = (finalScore.correct / finalScore.total) * 100;

    const { data: existing } = await supabase
      .from('subtopic_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('subtopic_id', subtopic.id)
      .maybeSingle();

    if (existing) {
      const totalAttempts = existing.total_questions_attempted + finalScore.total;
      const totalCorrect = existing.correct_answers + finalScore.correct;
      const overallAccuracy = (totalCorrect / totalAttempts) * 100;

      await supabase
        .from('subtopic_progress')
        .update({
          accuracy_percentage: overallAccuracy,
          total_questions_attempted: totalAttempts,
          correct_answers: totalCorrect,
          last_practiced_at: new Date().toISOString()
        })
        .eq('id', existing.id);

      if (overallAccuracy >= 85 && !existing.is_unlocked) {
        await supabase
          .from('subtopic_progress')
          .update({ is_unlocked: true })
          .eq('id', existing.id);

        const { data: allSubtopics } = await supabase
          .from('subtopics')
          .select('id, order_index')
          .eq('chapter_id', subtopic.chapter_id)
          .order('order_index');

        if (allSubtopics) {
          const currentIndex = allSubtopics.findIndex(s => s.id === subtopic.id);
          if (currentIndex < allSubtopics.length - 1) {
            const nextSubtopic = allSubtopics[currentIndex + 1];

            const { data: nextProgress } = await supabase
              .from('subtopic_progress')
              .select('*')
              .eq('user_id', user.id)
              .eq('subtopic_id', nextSubtopic.id)
              .maybeSingle();

            if (!nextProgress) {
              await supabase.from('subtopic_progress').insert({
                user_id: user.id,
                subtopic_id: nextSubtopic.id,
                is_unlocked: false
              });
            }
          }
        }
      }
    } else {
      await supabase.from('subtopic_progress').insert({
        user_id: user.id,
        subtopic_id: subtopic.id,
        is_unlocked: accuracy >= 85,
        accuracy_percentage: accuracy,
        total_questions_attempted: finalScore.total,
        correct_answers: finalScore.correct,
        last_practiced_at: new Date().toISOString()
      });
    }
  };

  const handleNext = () => {
    setShowResult(false);
    setSelectedAnswer('');
    setCurrentIndex(currentIndex + 1);
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setScore({ correct: 0, total: 0 });
    setCompleted(false);
    setMistakeCount({});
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
                  Excellent! Next subtopic unlocked!
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4 mb-8">
              <p className="text-orange-700 font-semibold">
                Keep practicing to reach 85% and unlock the next subtopic!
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
              Back to Subtopics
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

        <div className="text-sm font-medium text-purple-600 mb-4 inline-block bg-purple-50 px-3 py-1 rounded-full">
          {subtopic.title}
        </div>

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
                {isCorrect ? 'Correct!' : 'Incorrect'}
              </span>
            </div>
            <p className="text-gray-700 leading-relaxed">{question.explanation}</p>
            {!isCorrect && similarQuestions[question.id] && similarQuestions[question.id].length > 0 && (
              <p className="text-orange-700 font-medium mt-3">
                More similar questions added to help you practice!
              </p>
            )}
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
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105 shadow-lg"
            >
              <span>{currentIndex < questions.length - 1 ? 'Next Question' : 'See Results'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
