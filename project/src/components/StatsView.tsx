import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  TrendingUp, Target, Award, Clock, CheckCircle, XCircle,
  BarChart3, Calendar, Zap, ArrowLeft, Trophy, Flame
} from 'lucide-react';

interface StatsViewProps {
  onBack: () => void;
}

interface UserStats {
  totalQuestionsAttempted: number;
  totalCorrect: number;
  totalIncorrect: number;
  overallAccuracy: number;
  topicsCompleted: number;
  topicsInProgress: number;
  topicsLocked: number;
  currentStreak: number;
  bestAccuracyTopic: string;
  weakestTopic: string;
  recentActivity: Array<{
    date: string;
    questionsAnswered: number;
    accuracy: number;
  }>;
}

export function StatsView({ onBack }: StatsViewProps) {
  const [stats, setStats] = useState<UserStats>({
    totalQuestionsAttempted: 0,
    totalCorrect: 0,
    totalIncorrect: 0,
    overallAccuracy: 0,
    topicsCompleted: 0,
    topicsInProgress: 0,
    topicsLocked: 0,
    currentStreak: 0,
    bestAccuracyTopic: 'N/A',
    weakestTopic: 'N/A',
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadStats();
  }, [user]);

  const loadStats = async () => {
    if (!user) return;

    setLoading(true);

    const { data: progressData } = await supabase
      .from('user_progress')
      .select('*, topics(title)')
      .eq('user_id', user.id);

    const { data: answersData } = await supabase
      .from('user_answers')
      .select('*')
      .eq('user_id', user.id);

    if (progressData && answersData) {
      const totalQuestions = progressData.reduce((sum, p) => sum + p.total_questions_attempted, 0);
      const totalCorrect = progressData.reduce((sum, p) => sum + p.correct_answers, 0);
      const totalIncorrect = totalQuestions - totalCorrect;
      const overallAccuracy = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0;

      const completed = progressData.filter(p => p.accuracy_percentage >= 85).length;
      const inProgress = progressData.filter(p => p.is_unlocked && p.accuracy_percentage < 85).length;

      const { data: allTopics } = await supabase.from('topics').select('id');
      const totalTopics = allTopics?.length || 0;
      const locked = totalTopics - completed - inProgress;

      let bestTopic = 'N/A';
      let weakestTopic = 'N/A';
      let maxAccuracy = 0;
      let minAccuracy = 100;

      progressData.forEach(p => {
        if (p.total_questions_attempted > 0) {
          if (p.accuracy_percentage > maxAccuracy) {
            maxAccuracy = p.accuracy_percentage;
            bestTopic = (p as any).topics?.title || 'N/A';
          }
          if (p.accuracy_percentage < minAccuracy && p.is_unlocked) {
            minAccuracy = p.accuracy_percentage;
            weakestTopic = (p as any).topics?.title || 'N/A';
          }
        }
      });

      const recentAnswers = answersData
        .sort((a, b) => new Date(b.attempted_at).getTime() - new Date(a.attempted_at).getTime())
        .slice(0, 10);

      const activityMap = new Map<string, { correct: number; total: number }>();
      recentAnswers.forEach(answer => {
        const date = new Date(answer.attempted_at).toLocaleDateString();
        const existing = activityMap.get(date) || { correct: 0, total: 0 };
        existing.total++;
        if (answer.is_correct) existing.correct++;
        activityMap.set(date, existing);
      });

      const recentActivity = Array.from(activityMap.entries())
        .map(([date, data]) => ({
          date,
          questionsAnswered: data.total,
          accuracy: (data.correct / data.total) * 100
        }))
        .slice(0, 7);

      setStats({
        totalQuestionsAttempted: totalQuestions,
        totalCorrect,
        totalIncorrect,
        overallAccuracy,
        topicsCompleted: completed,
        topicsInProgress: inProgress,
        topicsLocked: locked,
        currentStreak: calculateStreak(answersData),
        bestAccuracyTopic: bestTopic,
        weakestTopic,
        recentActivity
      });
    }

    setLoading(false);
  };

  const calculateStreak = (answers: any[]) => {
    if (answers.length === 0) return 0;

    const sortedAnswers = answers.sort((a, b) =>
      new Date(b.attempted_at).getTime() - new Date(a.attempted_at).getTime()
    );

    let streak = 0;
    for (const answer of sortedAnswers) {
      if (answer.is_correct) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 mb-6 font-semibold transition"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Subjects</span>
      </button>

      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent mb-2">
          Your Learning Stats
        </h1>
        <p className="text-gray-600">Track your progress and see how you're improving</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl p-6 text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <Target className="w-10 h-10 opacity-80" />
            <div className="text-right">
              <div className="text-3xl font-bold">{Math.round(stats.overallAccuracy)}%</div>
              <div className="text-sm opacity-80">Overall Accuracy</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl p-6 text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <Trophy className="w-10 h-10 opacity-80" />
            <div className="text-right">
              <div className="text-3xl font-bold">{stats.topicsCompleted}</div>
              <div className="text-sm opacity-80">Topics Completed</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-3xl p-6 text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <Flame className="w-10 h-10 opacity-80" />
            <div className="text-right">
              <div className="text-3xl font-bold">{stats.currentStreak}</div>
              <div className="text-sm opacity-80">Current Streak</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-3xl p-6 text-white shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <CheckCircle className="w-10 h-10 opacity-80" />
            <div className="text-right">
              <div className="text-3xl font-bold">{stats.totalQuestionsAttempted}</div>
              <div className="text-sm opacity-80">Questions Attempted</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-purple-100">
          <div className="flex items-center mb-6">
            <BarChart3 className="w-8 h-8 text-purple-600 mr-3" />
            <h2 className="text-2xl font-bold text-gray-800">Performance Breakdown</h2>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-700 font-medium">Correct Answers</span>
                <span className="text-green-600 font-bold">{stats.totalCorrect}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all"
                  style={{ width: `${stats.totalQuestionsAttempted > 0 ? (stats.totalCorrect / stats.totalQuestionsAttempted) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-700 font-medium">Incorrect Answers</span>
                <span className="text-red-600 font-bold">{stats.totalIncorrect}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-red-500 to-orange-500 h-3 rounded-full transition-all"
                  style={{ width: `${stats.totalQuestionsAttempted > 0 ? (stats.totalIncorrect / stats.totalQuestionsAttempted) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            <div className="pt-4 border-t-2 border-gray-100">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-purple-50 rounded-xl p-4">
                  <div className="text-sm text-gray-600 mb-1">Best Topic</div>
                  <div className="font-bold text-purple-700 text-sm">{stats.bestAccuracyTopic}</div>
                </div>
                <div className="bg-orange-50 rounded-xl p-4">
                  <div className="text-sm text-gray-600 mb-1">Needs Practice</div>
                  <div className="font-bold text-orange-700 text-sm">{stats.weakestTopic}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-purple-100">
          <div className="flex items-center mb-6">
            <Award className="w-8 h-8 text-purple-600 mr-3" />
            <h2 className="text-2xl font-bold text-gray-800">Topic Progress</h2>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border-2 border-green-200">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">Completed</div>
                    <div className="text-sm text-gray-600">85%+ accuracy achieved</div>
                  </div>
                </div>
                <div className="text-3xl font-bold text-green-600">{stats.topicsCompleted}</div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border-2 border-yellow-200">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">In Progress</div>
                    <div className="text-sm text-gray-600">Currently learning</div>
                  </div>
                </div>
                <div className="text-3xl font-bold text-yellow-600">{stats.topicsInProgress}</div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 border-2 border-gray-200">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gray-400 rounded-xl flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">Locked</div>
                    <div className="text-sm text-gray-600">Not yet unlocked</div>
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-600">{stats.topicsLocked}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {stats.recentActivity.length > 0 && (
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-purple-100">
          <div className="flex items-center mb-6">
            <Calendar className="w-8 h-8 text-purple-600 mr-3" />
            <h2 className="text-2xl font-bold text-gray-800">Recent Activity</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-4">
            {stats.recentActivity.map((activity, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border-2 border-purple-100"
              >
                <div className="text-xs text-gray-600 mb-2">{activity.date}</div>
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {activity.questionsAnswered}
                </div>
                <div className="text-xs text-gray-600">questions</div>
                <div className="mt-2 text-sm font-semibold text-green-600">
                  {Math.round(activity.accuracy)}% correct
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
