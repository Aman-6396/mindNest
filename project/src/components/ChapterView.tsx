import { useEffect, useState } from 'react';
import { supabase, Chapter, Subtopic, SubtopicProgress } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Lock, CheckCircle, BookOpen, Play } from 'lucide-react';

interface ChapterViewProps {
  chapter: Chapter;
  onSelectSubtopic: (subtopic: Subtopic) => void;
}

export function ChapterView({ chapter, onSelectSubtopic }: ChapterViewProps) {
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [progress, setProgress] = useState<{ [key: string]: SubtopicProgress }>({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadSubtopics();
  }, [chapter.id]);

  const loadSubtopics = async () => {
    setLoading(true);

    const { data: subtopicsData } = await supabase
      .from('subtopics')
      .select('*')
      .eq('chapter_id', chapter.id)
      .order('order_index');

    if (subtopicsData) {
      setSubtopics(subtopicsData);

      if (user) {
        const { data: progressData } = await supabase
          .from('subtopic_progress')
          .select('*')
          .eq('user_id', user.id)
          .in('subtopic_id', subtopicsData.map(s => s.id));

        if (progressData) {
          const progressMap: { [key: string]: SubtopicProgress } = {};
          progressData.forEach(p => {
            progressMap[p.subtopic_id] = p;
          });
          setProgress(progressMap);
        }

        if (subtopicsData.length > 0) {
          const firstSubtopic = subtopicsData[0];
          const firstProgress = progressData?.find(p => p.subtopic_id === firstSubtopic.id);

          if (!firstProgress) {
            await supabase.from('subtopic_progress').insert({
              user_id: user.id,
              subtopic_id: firstSubtopic.id,
              is_unlocked: true
            });

            setProgress(prev => ({
              ...prev,
              [firstSubtopic.id]: {
                id: '',
                user_id: user.id,
                subtopic_id: firstSubtopic.id,
                is_unlocked: true,
                accuracy_percentage: 0,
                total_questions_attempted: 0,
                correct_answers: 0,
                last_practiced_at: ''
              }
            }));
          }
        }
      }
    }

    setLoading(false);
  };

  const isSubtopicUnlocked = (subtopic: Subtopic, index: number): boolean => {
    if (index === 0) return true;

    const subtopicProgress = progress[subtopic.id];
    if (subtopicProgress?.is_unlocked) return true;

    const previousSubtopic = subtopics[index - 1];
    const previousProgress = progress[previousSubtopic?.id];

    return previousProgress?.is_unlocked && (previousProgress?.accuracy_percentage || 0) >= 85;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-xl p-8 border border-purple-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">{chapter.title}</h2>
          <p className="text-gray-600">{chapter.description}</p>
        </div>

        <div className="space-y-4">
          {subtopics.map((subtopic, index) => {
            const unlocked = isSubtopicUnlocked(subtopic, index);
            const subtopicProgress = progress[subtopic.id];
            const accuracy = subtopicProgress?.accuracy_percentage || 0;
            const completed = accuracy >= 85;

            return (
              <div
                key={subtopic.id}
                className={`p-6 rounded-xl border-2 transition ${
                  unlocked
                    ? 'border-purple-200 bg-white hover:border-purple-400 hover:shadow-md'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      completed
                        ? 'bg-green-100'
                        : unlocked
                        ? 'bg-purple-100'
                        : 'bg-gray-200'
                    }`}>
                      {completed ? (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      ) : unlocked ? (
                        <BookOpen className="w-6 h-6 text-purple-600" />
                      ) : (
                        <Lock className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className={`text-lg font-semibold ${
                        unlocked ? 'text-gray-800' : 'text-gray-400'
                      }`}>
                        {subtopic.title}
                      </h3>
                      {subtopicProgress && (
                        <div className="flex items-center space-x-4 mt-2">
                          <div className="text-sm text-gray-600">
                            Accuracy: <span className={`font-semibold ${
                              accuracy >= 85 ? 'text-green-600' : accuracy >= 50 ? 'text-orange-600' : 'text-red-600'
                            }`}>{Math.round(accuracy)}%</span>
                          </div>
                          <div className="text-sm text-gray-500">
                            {subtopicProgress.correct_answers}/{subtopicProgress.total_questions_attempted} correct
                          </div>
                        </div>
                      )}
                      {!unlocked && (
                        <p className="text-sm text-gray-500 mt-1">
                          Complete previous subtopic with 85% accuracy to unlock
                        </p>
                      )}
                    </div>
                  </div>
                  {unlocked && (
                    <button
                      onClick={() => onSelectSubtopic(subtopic)}
                      className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105 shadow-lg"
                    >
                      <Play className="w-5 h-5" />
                      <span>{completed ? 'Practice Again' : 'Start'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
