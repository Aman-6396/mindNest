import { useEffect, useState } from 'react';
import { supabase, Subtopic, Topic } from '../lib/supabase';
import { BookText, ArrowRight, Lightbulb } from 'lucide-react';

interface TheoryViewProps {
  topic: Topic;
  onStartExercise: () => void;
}

export function TheoryView({ topic, onStartExercise }: TheoryViewProps) {
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubtopics();
  }, [topic.id]);

  const loadSubtopics = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('subtopics')
      .select('*')
      .eq('topic_id', topic.id)
      .order('order_index');

    if (data) setSubtopics(data);
    setLoading(false);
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
        <div className="flex items-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mr-4">
            <BookText className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{topic.title}</h1>
            <p className="text-gray-600 mt-1">{topic.description}</p>
          </div>
        </div>

        <div className="space-y-8 mt-8">
          {subtopics.map((subtopic, index) => (
            <div key={subtopic.id} className="border-l-4 border-gradient-to-b from-purple-500 to-pink-500 pl-6 py-2 rounded-lg bg-gradient-to-r from-purple-50/50 to-transparent">
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">
                {index + 1}. {subtopic.title}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4 whitespace-pre-line">
                {subtopic.theory_content}
              </p>

              {subtopic.examples && subtopic.examples.length > 0 && (
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-5 mt-4 border border-purple-100">
                  <div className="flex items-center mb-3">
                    <Lightbulb className="w-5 h-5 text-purple-600 mr-2" />
                    <h3 className="font-semibold text-purple-900">Examples:</h3>
                  </div>
                  <ul className="space-y-3">
                    {subtopic.examples.map((example, idx) => (
                      <li key={idx} className="flex flex-col bg-white/50 p-3 rounded-lg">
                        <span className="text-gray-800 font-medium">
                          "{example.sentence}"
                        </span>
                        <span className="text-sm text-gray-600 mt-1 ml-4">
                          → {example.explanation}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            onClick={onStartExercise}
            className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:from-purple-700 hover:to-pink-700 transition shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <span>Start Practice Exercise</span>
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
