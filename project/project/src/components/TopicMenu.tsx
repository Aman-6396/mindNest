import { useEffect, useState } from 'react';
import { supabase, Topic, UserProgress } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Lock, CheckCircle, Circle, Award } from 'lucide-react';

interface TopicMenuProps {
  onSelectTopic: (topic: Topic) => void;
  selectedTopic: Topic | null;
}

export function TopicMenu({ onSelectTopic, selectedTopic }: TopicMenuProps) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgress>>({});
  const { user } = useAuth();

  useEffect(() => {
    loadTopics();
    loadProgress();
  }, [user]);

  const loadTopics = async () => {
    const { data } = await supabase
      .from('topics')
      .select('*')
      .order('order_index');

    if (data) setTopics(data);
  };

  const loadProgress = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id);

    if (data) {
      const progressMap: Record<string, UserProgress> = {};
      data.forEach(p => {
        progressMap[p.topic_id] = p;
      });
      setProgress(progressMap);
    }

    if (data && data.length === 0 && topics.length > 0) {
      await supabase
        .from('user_progress')
        .insert({
          user_id: user.id,
          topic_id: topics[0].id,
          is_unlocked: true
        });
      loadProgress();
    }
  };

  const getTopicStatus = (topic: Topic, index: number) => {
    const topicProgress = progress[topic.id];

    if (!topicProgress && index === 0) {
      return { unlocked: true, accuracy: 0, completed: false };
    }

    if (!topicProgress) {
      return { unlocked: false, accuracy: 0, completed: false };
    }

    return {
      unlocked: topicProgress.is_unlocked,
      accuracy: topicProgress.accuracy_percentage,
      completed: topicProgress.accuracy_percentage >= 85
    };
  };

  return (
    <div className="w-full bg-white/80 backdrop-blur-lg border-b border-purple-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center space-x-3 overflow-x-auto py-4 scrollbar-hide">
          {topics.map((topic, index) => {
            const status = getTopicStatus(topic, index);
            const isSelected = selectedTopic?.id === topic.id;

            return (
              <button
                key={topic.id}
                onClick={() => status.unlocked && onSelectTopic(topic)}
                disabled={!status.unlocked}
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-xl font-medium whitespace-nowrap transition transform hover:scale-105
                  ${isSelected
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : status.unlocked
                    ? 'bg-white text-gray-800 hover:bg-gray-50 border-2 border-gray-200'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed border-2 border-gray-100'
                  }
                `}
              >
                {status.completed ? (
                  <Award className="w-5 h-5 text-yellow-400" />
                ) : status.unlocked ? (
                  <Circle className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
                <span>{topic.title}</span>
                {status.unlocked && status.accuracy > 0 && (
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                    isSelected
                      ? 'bg-white/20'
                      : status.completed
                      ? 'bg-green-100 text-green-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {Math.round(status.accuracy)}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
