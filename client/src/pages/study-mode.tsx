import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, Brain, Gamepad2, Users, Zap, Target, Clock, Star } from "lucide-react";
import { LunaMascot } from "@/components/luna-mascot";

interface StudyMethod {
  id: string;
  name: string;
  description: string;
  icon: string;
  effectiveness: number;
  timeEstimate: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'reading' | 'practice' | 'interactive' | 'social';
}

interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
  studyMethods: StudyMethod[];
}

export function StudyMode() {
  const [, navigate] = useLocation();
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [showRecommendations, setShowRecommendations] = useState(false);

  const subjects: Subject[] = [
    {
      id: 'math',
      name: 'Mathematics',
      icon: '📊',
      color: 'from-blue-500 to-indigo-600',
      studyMethods: [
        {
          id: 'practice-problems',
          name: 'Practice Problems',
          description: 'Work through math problems step by step with immediate feedback',
          icon: '🧮',
          effectiveness: 95,
          timeEstimate: '15-30 min',
          difficulty: 'medium',
          type: 'practice'
        },
        {
          id: 'visual-learning',
          name: 'Visual Learning',
          description: 'Use diagrams, charts, and interactive visualizations',
          icon: '📈',
          effectiveness: 85,
          timeEstimate: '20-25 min',
          difficulty: 'easy',
          type: 'interactive'
        },
        {
          id: 'speed-drills',
          name: 'Speed Drills',
          description: 'Quick calculation exercises to build fluency',
          icon: '⚡',
          effectiveness: 80,
          timeEstimate: '10-15 min',
          difficulty: 'easy',
          type: 'practice'
        }
      ]
    },
    {
      id: 'science',
      name: 'Science',
      icon: '🔬',
      color: 'from-green-500 to-emerald-600',
      studyMethods: [
        {
          id: 'experiments',
          name: 'Virtual Experiments',
          description: 'Conduct safe virtual experiments to understand concepts',
          icon: '🧪',
          effectiveness: 90,
          timeEstimate: '25-35 min',
          difficulty: 'medium',
          type: 'interactive'
        },
        {
          id: 'concept-mapping',
          name: 'Concept Mapping',
          description: 'Create visual connections between scientific ideas',
          icon: '🕸️',
          effectiveness: 85,
          timeEstimate: '20-30 min',
          difficulty: 'medium',
          type: 'interactive'
        },
        {
          id: 'flashcards',
          name: 'Scientific Terms',
          description: 'Master vocabulary with spaced repetition flashcards',
          icon: '🃏',
          effectiveness: 75,
          timeEstimate: '15-20 min',
          difficulty: 'easy',
          type: 'practice'
        }
      ]
    },
    {
      id: 'english',
      name: 'English',
      icon: '📚',
      color: 'from-purple-500 to-pink-600',
      studyMethods: [
        {
          id: 'reading-comprehension',
          name: 'Reading Comprehension',
          description: 'Read passages and answer questions to improve understanding',
          icon: '📖',
          effectiveness: 90,
          timeEstimate: '20-30 min',
          difficulty: 'medium',
          type: 'reading'
        },
        {
          id: 'vocabulary-builder',
          name: 'Vocabulary Building',
          description: 'Learn new words through context and repetition',
          icon: '📝',
          effectiveness: 80,
          timeEstimate: '15-25 min',
          difficulty: 'easy',
          type: 'practice'
        },
        {
          id: 'writing-prompts',
          name: 'Creative Writing',
          description: 'Practice writing skills with guided prompts',
          icon: '✍️',
          effectiveness: 85,
          timeEstimate: '25-35 min',
          difficulty: 'hard',
          type: 'practice'
        }
      ]
    },
    {
      id: 'history',
      name: 'History',
      icon: '🏛️',
      color: 'from-yellow-500 to-orange-600',
      studyMethods: [
        {
          id: 'timeline-study',
          name: 'Timeline Study',
          description: 'Learn events chronologically with interactive timelines',
          icon: '📅',
          effectiveness: 85,
          timeEstimate: '20-30 min',
          difficulty: 'medium',
          type: 'interactive'
        },
        {
          id: 'story-method',
          name: 'Story Method',
          description: 'Learn history through engaging narratives and stories',
          icon: '📚',
          effectiveness: 80,
          timeEstimate: '25-35 min',
          difficulty: 'easy',
          type: 'reading'
        },
        {
          id: 'debate-practice',
          name: 'Historical Debates',
          description: 'Understand different perspectives through simulated debates',
          icon: '⚖️',
          effectiveness: 75,
          timeEstimate: '30-40 min',
          difficulty: 'hard',
          type: 'social'
        }
      ]
    }
  ];

  const selectedSubjectData = subjects.find(s => s.id === selectedSubject);

  const handleSubjectSelect = (subjectId: string) => {
    setSelectedSubject(subjectId);
    setShowRecommendations(true);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'reading': return <BookOpen className="w-4 h-4" />;
      case 'practice': return <Target className="w-4 h-4" />;
      case 'interactive': return <Gamepad2 className="w-4 h-4" />;
      case 'social': return <Users className="w-4 h-4" />;
      default: return <Brain className="w-4 h-4" />;
    }
  };

  if (showRecommendations && selectedSubjectData) {
    return (
      <div className="mobile-container bg-gradient-to-br from-indigo-600 to-purple-700">
        <div className="flex flex-col h-full text-white p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              onClick={() => setShowRecommendations(false)}
              className="text-white hover:bg-white hover:bg-opacity-20"
              data-testid="button-back-to-subjects"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{selectedSubjectData.icon}</span>
              <h1 className="text-xl font-bold">{selectedSubjectData.name}</h1>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              className="text-white hover:bg-white hover:bg-opacity-20"
              data-testid="button-home"
            >
              Home
            </Button>
          </div>

          {/* Luna's Recommendations Header */}
          <motion.div
            className="text-center mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex justify-center mb-4">
              <LunaMascot 
                mood="thinking" 
                size="large" 
                position="inline"
                interactive={true}
                context="lesson"
              />
            </div>
            <h2 className="text-2xl font-bold mb-2">Luna's Study Recommendations</h2>
            <p className="text-lg opacity-90">
              Based on your {selectedSubjectData.name.toLowerCase()} learning goals, here are the best study methods for you!
            </p>
          </motion.div>

          {/* Study Methods */}
          <div className="flex-1 space-y-4 overflow-y-auto">
            {selectedSubjectData.studyMethods
              .sort((a, b) => b.effectiveness - a.effectiveness)
              .map((method, index) => (
                <motion.div
                  key={method.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <Card className="border-2 border-white border-opacity-20 bg-white bg-opacity-10 backdrop-blur-sm">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="text-3xl">{method.icon}</div>
                          <div>
                            <CardTitle className="text-white text-lg">{method.name}</CardTitle>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge className={getDifficultyColor(method.difficulty)}>
                                {method.difficulty}
                              </Badge>
                              <Badge variant="outline" className="text-white border-white">
                                {getTypeIcon(method.type)}
                                <span className="ml-1 capitalize">{method.type}</span>
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center space-x-1 text-yellow-300">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="font-bold">{method.effectiveness}%</span>
                          </div>
                          <div className="flex items-center space-x-1 text-white text-sm opacity-80">
                            <Clock className="w-3 h-3" />
                            <span>{method.timeEstimate}</span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-white opacity-90 text-sm mb-4">
                        {method.description}
                      </p>
                      <Button
                        className="w-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white border border-white border-opacity-30"
                        data-testid={`button-start-${method.id}`}
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        Start This Method
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
          </div>

          {/* Luna's Additional Tips */}
          <motion.div
            className="mt-6 p-4 bg-white bg-opacity-10 rounded-lg border border-white border-opacity-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-start space-x-3">
              <div className="text-2xl">💡</div>
              <div>
                <h3 className="font-semibold mb-2">Luna's Study Tips:</h3>
                <ul className="text-sm opacity-90 space-y-1">
                  <li>• Start with the highest effectiveness method for best results</li>
                  <li>• Mix different study types to keep learning engaging</li>
                  <li>• Take breaks every 20-30 minutes to stay focused</li>
                  <li>• Practice regularly rather than cramming before tests</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container bg-gradient-to-br from-emerald-600 to-teal-700">
      <div className="flex flex-col h-full text-white p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="text-white hover:bg-white hover:bg-opacity-20"
            data-testid="button-back-home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">Study Mode</h1>
          <div className="w-10" /> {/* Spacer */}
        </div>

        {/* Luna Introduction */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex justify-center mb-4">
            <LunaMascot 
              mood="encouraging" 
              size="large" 
              position="inline"
              interactive={true}
              context="lesson"
            />
          </div>
          <h2 className="text-2xl font-bold mb-2">Choose Your Subject</h2>
          <p className="text-lg opacity-90">
            I'll recommend the best study methods based on what you want to learn!
          </p>
        </motion.div>

        {/* Subject Selection */}
        <div className="flex-1 space-y-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className="text-lg font-semibold mb-4 text-center">Select a Subject to Study:</h3>
          </motion.div>

          {subjects.map((subject, index) => (
            <motion.div
              key={subject.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
            >
              <Card 
                className="border-2 border-white border-opacity-20 bg-white bg-opacity-10 backdrop-blur-sm cursor-pointer hover:bg-opacity-20 transition-all duration-200"
                onClick={() => handleSubjectSelect(subject.id)}
                data-testid={`card-subject-${subject.id}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-4xl">{subject.icon}</div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{subject.name}</h3>
                        <p className="text-white opacity-80 text-sm">
                          {subject.studyMethods.length} study methods available
                        </p>
                      </div>
                    </div>
                    <ArrowLeft className="w-6 h-6 text-white opacity-60 rotate-180" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Bottom Tip */}
        <motion.div
          className="mt-6 p-4 bg-white bg-opacity-10 rounded-lg border border-white border-opacity-20 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <p className="text-sm opacity-90">
            ✨ Luna will analyze your learning style and recommend the most effective study methods for each subject!
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default StudyMode;