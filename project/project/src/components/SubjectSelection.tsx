import { BookText, Calculator, Globe, Palette, TrendingUp, Award, Clock, Target } from 'lucide-react';

type Subject = 'grammar' | 'math' | 'science' | 'art';

interface SubjectData {
  id: Subject;
  name: string;
  description: string;
  icon: typeof BookText;
  color: string;
  gradient: string;
  available: boolean;
  stats?: {
    topicsCompleted: number;
    totalTopics: number;
    accuracy: number;
    timeSpent: string;
  };
}

interface SubjectSelectionProps {
  onSelectSubject: (subject: Subject) => void;
  onShowStats: () => void;
}

export function SubjectSelection({ onSelectSubject, onShowStats }: SubjectSelectionProps) {
  const subjects: SubjectData[] = [
    {
      id: 'grammar',
      name: 'Grammar',
      description: 'Master English grammar with adaptive learning',
      icon: BookText,
      color: 'from-purple-500 to-pink-500',
      gradient: 'from-purple-100 to-pink-100',
      available: true,
      stats: {
        topicsCompleted: 0,
        totalTopics: 8,
        accuracy: 0,
        timeSpent: '0h'
      }
    },
    {
      id: 'math',
      name: 'Mathematics',
      description: 'Solve problems and improve your math skills',
      icon: Calculator,
      color: 'from-blue-500 to-cyan-500',
      gradient: 'from-blue-100 to-cyan-100',
      available: false
    },
    {
      id: 'science',
      name: 'Science',
      description: 'Explore the wonders of scientific concepts',
      icon: Globe,
      color: 'from-green-500 to-emerald-500',
      gradient: 'from-green-100 to-emerald-100',
      available: false
    },
    {
      id: 'art',
      name: 'Art & Design',
      description: 'Unleash your creativity and artistic talents',
      icon: Palette,
      color: 'from-orange-500 to-red-500',
      gradient: 'from-orange-100 to-red-100',
      available: false
    }
  ];

  return (
    <main className="py-12 px-4 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <div className="inline-block mb-4">
            <div className="flex items-center justify-center space-x-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-xl">
                <Target className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
          <h2 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent mb-4">
            Choose Your Path
          </h2>
          <p className="text-gray-600 text-xl max-w-2xl mx-auto">
            Select a subject and start your personalized learning journey with adaptive AI-powered practice
          </p>

          <button
            onClick={onShowStats}
            className="mt-6 inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm border-2 border-purple-200 text-purple-700 px-6 py-3 rounded-xl font-semibold hover:bg-purple-50 transition transform hover:scale-105 shadow-lg"
          >
            <TrendingUp className="w-5 h-5" />
            <span>View My Progress</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {subjects.map((subject, index) => {
            const Icon = subject.icon;
            return (
              <button
                key={subject.id}
                onClick={() => subject.available && onSelectSubject(subject.id)}
                disabled={!subject.available}
                className={`
                  group relative p-8 rounded-3xl transition-all duration-300 transform
                  ${subject.available
                    ? 'bg-white/80 backdrop-blur-lg cursor-pointer hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-purple-200'
                    : 'bg-gray-100/80 backdrop-blur-lg cursor-not-allowed opacity-70'
                  }
                `}
                style={{
                  animationDelay: `${index * 100}ms`
                }}
              >
                {!subject.available && (
                  <div className="absolute top-4 right-4 flex items-center space-x-1 bg-gradient-to-r from-gray-600 to-gray-700 text-white text-xs px-3 py-1.5 rounded-full font-semibold shadow-lg">
                    <Clock className="w-3 h-3" />
                    <span>Coming Soon</span>
                  </div>
                )}

                {subject.available && subject.stats && (
                  <div className="absolute top-4 right-4 flex items-center space-x-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs px-3 py-1.5 rounded-full font-semibold shadow-lg">
                    <Award className="w-3 h-3" />
                    <span>{subject.stats.topicsCompleted}/{subject.stats.totalTopics}</span>
                  </div>
                )}

                <div className={`
                  w-24 h-24 rounded-3xl bg-gradient-to-br ${subject.color}
                  flex items-center justify-center mb-6 mx-auto shadow-xl
                  transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-3
                `}>
                  <Icon className="w-12 h-12 text-white" />
                </div>

                <h3 className="text-2xl font-bold text-gray-800 mb-2">
                  {subject.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {subject.description}
                </p>

                {subject.available && subject.stats ? (
                  <div className={`mt-4 pt-4 border-t-2 border-gray-100 space-y-2`}>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Accuracy</span>
                      <span className="font-bold text-purple-600">{subject.stats.accuracy}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`bg-gradient-to-r ${subject.color} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${subject.stats.accuracy}%` }}
                      ></div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 pt-4 border-t-2 border-gray-100">
                    <p className="text-gray-500 text-sm font-medium">
                      {subject.available ? 'Start your journey' : 'Stay tuned'}
                    </p>
                  </div>
                )}

                {subject.available && (
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none"
                    style={{background: `linear-gradient(to bottom right, ${subject.color})`}}
                  ></div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-block bg-white/60 backdrop-blur-lg rounded-2xl p-6 border-2 border-purple-100 shadow-xl">
            <h3 className="text-xl font-bold text-gray-800 mb-2">Adaptive Learning Technology</h3>
            <p className="text-gray-600 text-sm max-w-2xl">
              Our AI-powered system tracks your progress and adapts to your learning style,
              providing personalized questions to help you master each concept effectively.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
