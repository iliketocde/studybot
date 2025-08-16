import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { BottomNavigation } from "@/components/bottom-navigation";
import { AIAssistant } from "@/components/ai-assistant";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Subject, UserProgress } from "@shared/schema";
import { BookOpen, Trophy, Clock, Target, ExternalLink } from "lucide-react";

export default function Subjects() {
  const [, navigate] = useLocation();

  const { data: subjectsData, isLoading: subjectsLoading } = useQuery<{ subjects: Subject[] }>({
    queryKey: ["/api/subjects"],
  });

  const { data: progressData, isLoading } = useQuery<{ progress: UserProgress[] }>({
    queryKey: ["/api/progress"],
  });

  // Internal curriculum content for each subject with lessons built into StudyQuest
  const curriculumContent: Record<string, { lessons: { title: string; id: string; description: string; xpReward: number; difficulty: string }[] }> = {
    "Math": {
      lessons: [
        { title: "Number Adventures: Counting Like a Pro", id: "math-counting", description: "Master counting, patterns, and number sense with fun activities", xpReward: 50, difficulty: "beginner" },
        { title: "Addition & Subtraction Detective", id: "math-arithmetic", description: "Solve number mysteries using addition and subtraction", xpReward: 60, difficulty: "beginner" },
        { title: "Multiplication Magic Show", id: "math-multiplication", description: "Learn multiplication tricks and become a math magician", xpReward: 70, difficulty: "intermediate" },
        { title: "Fraction Pizza Party", id: "math-fractions", description: "Understand fractions by sharing pizza and treats", xpReward: 80, difficulty: "intermediate" },
        { title: "Algebra Adventures: Mystery X", id: "math-algebra", description: "Discover the secret world of variables and equations", xpReward: 90, difficulty: "advanced" },
        { title: "Geometry Explorer", id: "math-geometry", description: "Explore shapes, angles, and spatial relationships", xpReward: 85, difficulty: "intermediate" },
      ]
    },
    "Science": {
      lessons: [
        { title: "Amazing Animals & Their Habitats", id: "science-animals", description: "Discover how animals live and adapt to their environments", xpReward: 55, difficulty: "beginner" },
        { title: "Weather Warriors", id: "science-weather", description: "Learn about clouds, rain, snow, and weather patterns", xpReward: 60, difficulty: "beginner" },
        { title: "Plants: Nature's Superheroes", id: "science-plants", description: "Explore how plants grow, make food, and help our planet", xpReward: 65, difficulty: "beginner" },
        { title: "Matter Detectives", id: "science-matter", description: "Investigate solids, liquids, gases, and chemical changes", xpReward: 75, difficulty: "intermediate" },
        { title: "Space Explorers", id: "science-space", description: "Journey through our solar system and beyond", xpReward: 80, difficulty: "intermediate" },
        { title: "Human Body Heroes", id: "science-body", description: "Discover how your amazing body works", xpReward: 85, difficulty: "advanced" },
      ]
    },
    "English": {
      lessons: [
        { title: "Alphabet Adventures", id: "english-letters", description: "Master letters, sounds, and phonics through fun stories", xpReward: 45, difficulty: "beginner" },
        { title: "Story Builder Workshop", id: "english-writing", description: "Create amazing stories with characters and adventures", xpReward: 70, difficulty: "intermediate" },
        { title: "Reading Detective", id: "english-reading", description: "Solve mysteries hidden in books and stories", xpReward: 65, difficulty: "intermediate" },
        { title: "Grammar Superhero Training", id: "english-grammar", description: "Learn grammar rules to become a language superhero", xpReward: 60, difficulty: "intermediate" },
        { title: "Vocabulary Treasure Hunt", id: "english-vocabulary", description: "Discover new words and expand your word treasure chest", xpReward: 55, difficulty: "beginner" },
        { title: "Poetry Magic", id: "english-poetry", description: "Create magical poems with rhythm, rhyme, and imagination", xpReward: 75, difficulty: "advanced" },
      ]
    },
    "History": {
      lessons: [
        { title: "Ancient Civilizations Quest", id: "history-ancient", description: "Time travel to ancient Egypt, Greece, and Rome", xpReward: 70, difficulty: "intermediate" },
        { title: "Medieval Knights & Castles", id: "history-medieval", description: "Explore the world of knights, castles, and medieval life", xpReward: 65, difficulty: "beginner" },
        { title: "American Pioneers Adventure", id: "history-pioneers", description: "Journey with pioneers as they explore new lands", xpReward: 75, difficulty: "intermediate" },
        { title: "World Explorers", id: "history-explorers", description: "Sail with famous explorers who discovered new worlds", xpReward: 70, difficulty: "intermediate" },
        { title: "Presidents & Leaders", id: "history-leaders", description: "Meet important leaders who shaped our world", xpReward: 80, difficulty: "advanced" },
        { title: "Cultural Celebrations", id: "history-culture", description: "Discover traditions and celebrations around the world", xpReward: 60, difficulty: "beginner" },
      ]
    }
  };

  const handleSubjectClick = (subject: Subject) => {
    // For English/Reading subject, go directly to books, otherwise go to lessons
    if (subject.name === "English" || subject.name === "Reading") {
      navigate('/books');
    } else {
      navigate(`/subjects/${encodeURIComponent(subject.name)}/lessons`);
    }
  };

  const handleLessonClick = (subjectName: string, lessonId: string) => {
    // For English, navigate to books instead of lessons
    if (subjectName === "English" || subjectName === "Reading") {
      navigate('/books');
    } else {
      // Navigate to internal lesson viewer for other subjects
      navigate(`/subjects/${encodeURIComponent(subjectName)}/lessons/${lessonId}`);
    }
  };

  if (subjectsLoading || isLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading subjects...</p>
          </div>
        </div>
      </div>
    );
  }

  const subjects = subjectsData?.subjects || [];
  const progress = progressData?.progress || [];

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 content-safe-wide text-white page-header">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Subjects</h1>
          <p className="text-purple-100 text-sm">Choose a subject to start learning</p>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="page-content space-y-6">
        <div className="grid grid-cols-2 gap-4">
          {subjects.map((subject) => {
            const subjectProgress = progress.find(p => p.subjectId === subject.id);
            const progressPercent = subjectProgress ? (subjectProgress.progress / 100) * 100 : 0;
            
            return (
              <Card 
                key={subject.id} 
                className="cursor-pointer hover:shadow-lg transition-all duration-200 border-2 hover:border-purple-300"
                onClick={() => handleSubjectClick(subject)}
                data-testid={`subject-card-${subject.id}`}
              >
                <CardContent className="p-4">
                  {/* Subject Header */}
                  <div className="text-center mb-4">
                    <div className="text-5xl mb-2">{subject.icon}</div>
                    <h3 className="font-bold text-lg text-gray-800 dark:text-white mb-1">{subject.name}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{subject.description}</p>
                  </div>
                  
                  {/* Progress Section */}
                  <div className="mb-4 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary" className="text-xs">
                        Level {subjectProgress?.level || 1}
                      </Badge>
                      <div className="flex items-center text-xs text-purple-600">
                        <Trophy className="w-3 h-3 mr-1" />
                        {subjectProgress?.xp || 0} XP
                      </div>
                    </div>
                    <Progress value={progressPercent} className="h-2 mb-1" />
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {Math.round(progressPercent)}% Complete
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (subject.name === "English" || subject.name === "Reading") {
                            navigate('/books');
                          } else {
                            navigate(`/subjects/${encodeURIComponent(subject.name)}/lessons`);
                          }
                        }}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xs h-8"
                        size="sm"
                      >
                        {subject.name === "English" || subject.name === "Reading" ? "📖 Books" : "📚 Lessons"}
                      </Button>
                      <Button 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/subjects/${encodeURIComponent(subject.name)}/games`);
                        }}
                        className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white text-xs h-8"
                        size="sm"
                      >
                        🎮 Games
                      </Button>
                    </div>
                    
                    {/* Placement Test Button */}
                    {!(subjectProgress?.placementTestCompleted) && (
                      <Button 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/subjects/${encodeURIComponent(subject.name)}/placement-test`);
                        }}
                        variant="outline"
                        className="w-full text-xs h-8 border-orange-300 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                        size="sm"
                      >
                        🎯 Take Placement Test
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Featured Lessons Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
            <BookOpen className="w-5 h-5 mr-2" />
            Featured Lessons
          </h2>
          
          {Object.entries(curriculumContent).map(([subjectName, content]) => (
            <Card key={subjectName} className="border-2 border-purple-100 dark:border-purple-800">
              <CardContent className="p-4">
                <h3 className="font-bold text-lg mb-3 text-purple-700 dark:text-purple-300 flex items-center">
                  {subjectsData?.subjects.find(s => s.name === subjectName)?.icon} {subjectName} Adventures
                </h3>
                <div className="grid gap-3">
                  {content.lessons.slice(0, 3).map((lesson, index) => (
                    <div 
                      key={lesson.id}
                      className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg hover:from-purple-100 hover:to-pink-100 dark:hover:from-purple-800/30 dark:hover:to-pink-800/30 transition-all cursor-pointer border border-purple-200 dark:border-purple-700"
                      onClick={() => handleLessonClick(subjectName, lesson.id)}
                      data-testid={`lesson-${subjectName}-${lesson.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-800 dark:text-white">{lesson.title}</h4>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              lesson.difficulty === 'beginner' ? 'border-green-300 text-green-600' :
                              lesson.difficulty === 'intermediate' ? 'border-yellow-300 text-yellow-600' :
                              'border-red-300 text-red-600'
                            }`}
                          >
                            {lesson.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{lesson.description}</p>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="flex items-center text-purple-600">
                            <Trophy className="w-3 h-3 mr-1" />
                            {lesson.xpReward} XP
                          </span>
                          <span className="flex items-center text-gray-500">
                            <Clock className="w-3 h-3 mr-1" />
                            ~10 min
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Button 
                          size="sm" 
                          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                        >
                          {subjectName === "English" ? "Read" : "Start"}
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {/* View All Lessons Button */}
                  <Button 
                    variant="outline"
                    onClick={() => navigate(`/subjects/${encodeURIComponent(subjectName)}/lessons`)}
                    className="w-full mt-2 border-purple-300 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                  >
                    View All {subjectName} Lessons
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-3 flex items-center">
              <Target className="w-4 h-4 mr-2" />
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/games')}
                className="flex items-center justify-center space-x-2"
                data-testid="button-practice-games"
              >
                <Trophy className="w-4 h-4" />
                <span>Practice Games</span>
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/ai-tutor')}
                className="flex items-center justify-center space-x-2"
                data-testid="button-ask-luna"
              >
                <Clock className="w-4 h-4" />
                <span>Ask Luna</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
      <AIAssistant currentPage="subjects" context="User browsing subjects and curriculum content" />
    </div>
  );
}