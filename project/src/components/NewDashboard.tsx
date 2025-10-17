import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Chapter, Subtopic } from '../lib/supabase';
import { ChapterView } from './ChapterView';
import { SubtopicExerciseView } from './SubtopicExerciseView';
import { SubjectSelection } from './SubjectSelection';
import { StatsView } from './StatsView';
import { LogOut, Brain, Sparkles, BookOpen, ArrowLeft } from 'lucide-react';

type ViewMode = 'home' | 'stats' | 'chapters' | 'subtopics' | 'exercise';
type Subject = 'grammar' | 'math' | 'science' | 'art';

export function NewDashboard() {
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [selectedSubtopic, setSelectedSubtopic] = useState<Subtopic | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject>('grammar');
  const [viewMode, setViewMode] = useState<ViewMode>('home');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (selectedSubject === 'grammar') {
      loadChapters();
    }
  }, [user, selectedSubject]);

  const loadChapters = async () => {
    const { data } = await supabase
      .from('chapters')
      .select('*')
      .eq('subject', 'grammar')
      .order('order_index');

    if (data) {
      setChapters(data);
    }
  };

  const handleSelectSubject = (subject: Subject) => {
    if (subject === 'grammar') {
      setSelectedSubject(subject);
      setViewMode('chapters');
    }
  };

  const handleSelectChapter = (chapter: Chapter) => {
    setSelectedChapter(chapter);
    setViewMode('subtopics');
  };

  const handleSelectSubtopic = (subtopic: Subtopic) => {
    setSelectedSubtopic(subtopic);
    setViewMode('exercise');
  };

  const handleCompleteExercise = () => {
    setViewMode('subtopics');
    setSelectedSubtopic(null);
  };

  const handleShowStats = () => {
    setViewMode('stats');
  };

  const handleBackToHome = () => {
    setViewMode('home');
    setSelectedChapter(null);
    setSelectedSubtopic(null);
  };

  const handleBackToChapters = () => {
    setViewMode('chapters');
    setSelectedChapter(null);
    setSelectedSubtopic(null);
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

      {viewMode === 'chapters' && (
        <main className="py-8">
          <div className="max-w-4xl mx-auto px-4">
            <div className="mb-6 flex items-center justify-between">
              <button
                onClick={handleBackToHome}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Home</span>
              </button>
            </div>
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-xl p-8 border border-purple-100">
              <div className="text-center mb-8">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-6 mx-auto">
                  <BookOpen className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  Grammar Chapters
                </h2>
                <p className="text-gray-600 text-lg">
                  Select a chapter to start learning. Each chapter contains subtopics that unlock as you progress.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {chapters.map(chapter => (
                  <button
                    key={chapter.id}
                    onClick={() => handleSelectChapter(chapter)}
                    className="p-6 rounded-xl border-2 border-purple-200 bg-white hover:border-purple-400 hover:shadow-md transition text-left"
                  >
                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                      {chapter.title}
                    </h3>
                    <p className="text-gray-600">
                      {chapter.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>
      )}

      {viewMode === 'subtopics' && selectedChapter && (
        <main className="py-8">
          <div className="max-w-4xl mx-auto px-4 mb-6">
            <button
              onClick={handleBackToChapters}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Chapters</span>
            </button>
          </div>
          <ChapterView
            chapter={selectedChapter}
            onSelectSubtopic={handleSelectSubtopic}
          />
        </main>
      )}

      {viewMode === 'exercise' && selectedSubtopic && (
        <main className="py-8">
          <div className="max-w-4xl mx-auto px-4 mb-6">
            <button
              onClick={() => setViewMode('subtopics')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Subtopics</span>
            </button>
          </div>
          <SubtopicExerciseView
            subtopic={selectedSubtopic}
            onComplete={handleCompleteExercise}
          />
        </main>
      )}
    </div>
  );
}
