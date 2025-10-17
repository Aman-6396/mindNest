import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Topic } from '../lib/supabase';
import { TopicMenu } from './TopicMenu';
import { TheoryView } from './TheoryView';
import { AdaptiveExerciseView } from './AdaptiveExerciseView';
import { SubjectSelection } from './SubjectSelection';
import { StatsView } from './StatsView';
import { LogOut, Brain, Sparkles, BookText } from 'lucide-react';

type ViewMode = 'home' | 'stats' | 'topics' | 'theory' | 'exercise';
type Subject = 'grammar' | 'math' | 'science' | 'art';

export function Dashboard() {
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject>('grammar');
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [topics, setTopics] = useState<Topic[]>([]);
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (selectedSubject === 'grammar') {
      loadTopics();
      initializeUserProgress();
    }
  }, [user, selectedSubject]);

  const loadTopics = async () => {
    const { data } = await supabase
      .from('topics')
      .select('*')
      .order('order_index');

    if (data) {
      setTopics(data);
      if (data.length > 0 && !selectedTopic) {
        setSelectedTopic(data[0]);
      }
    }
  };

  const initializeUserProgress = async () => {
    if (!user) return;

    const { data: existingProgress } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id);

    if (!existingProgress || existingProgress.length === 0) {
      const { data: firstTopic } = await supabase
        .from('topics')
        .select('id')
        .order('order_index')
        .limit(1)
        .maybeSingle();

      if (firstTopic) {
        await supabase.from('user_progress').insert({
          user_id: user.id,
          topic_id: firstTopic.id,
          is_unlocked: true
        });
      }
    }
  };

  const handleSelectSubject = (subject: Subject) => {
    if (subject === 'grammar') {
      setSelectedSubject(subject);
      setViewMode('topics');
    }
  };

  const handleSelectTopic = (topic: Topic) => {
    setSelectedTopic(topic);
    setViewMode('theory');
  };

  const handleStartExercise = () => {
    setViewMode('exercise');
  };

  const handleCompleteExercise = () => {
    setViewMode('topics');
    loadTopics();
  };

  const handleShowStats = () => {
    setViewMode('stats');
  };

  const handleBackToHome = () => {
    setViewMode('home');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <header className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={handleBackToHome}
            className="flex items-center space-x-3 group"
          >
            <div className="relative">
              <Brain className="w-8 h-8 text-purple-600 group-hover:text-purple-700 transition" />
              <Sparkles className="w-4 h-4 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent">
              mindNest
            </h1>
          </button>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600 text-sm hidden sm:block">{user?.email}</span>
            <button
              onClick={signOut}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition px-4 py-2 rounded-lg hover:bg-gray-100"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {viewMode === 'home' && (
        <SubjectSelection
          onSelectSubject={handleSelectSubject}
          onShowStats={handleShowStats}
        />
      )}

      {viewMode === 'stats' && (
        <StatsView onBack={handleBackToHome} />
      )}

      {viewMode !== 'home' && viewMode !== 'stats' && selectedSubject === 'grammar' && (
        <>
          <TopicMenu
            onSelectTopic={handleSelectTopic}
            selectedTopic={selectedTopic}
          />

          <main className="py-8">
            {viewMode === 'topics' && selectedTopic && (
              <div className="max-w-4xl mx-auto px-4">
                <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-xl p-8 text-center border border-purple-100">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-6 mx-auto">
                    <BookText className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-4">
                    Welcome to Grammar Learning!
                  </h2>
                  <p className="text-gray-600 text-lg mb-6">
                    Select a topic from the menu above to start learning. Complete exercises with 85% accuracy to unlock new topics.
                  </p>
                  <button
                    onClick={() => setViewMode('theory')}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105 shadow-lg"
                  >
                    Start Learning
                  </button>
                </div>
              </div>
            )}

            {viewMode === 'theory' && selectedTopic && (
              <TheoryView
                topic={selectedTopic}
                onStartExercise={handleStartExercise}
              />
            )}

            {viewMode === 'exercise' && selectedTopic && (
              <AdaptiveExerciseView
                topic={selectedTopic}
                onComplete={handleCompleteExercise}
              />
            )}
          </main>
        </>
      )}
    </div>
  );
}
