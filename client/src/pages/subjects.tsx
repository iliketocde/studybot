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

  // Curriculum content for each subject with actual learning resources
  const curriculumContent: Record<string, { lessons: { title: string; url: string; description: string }[] }> = {
    "Math": {
      lessons: [
        { title: "Basic Arithmetic", url: "https://www.khanacademy.org/math/arithmetic", description: "Master addition, subtraction, multiplication, and division" },
        { title: "Fractions", url: "https://www.khanacademy.org/math/arithmetic/arith-fractions", description: "Understanding and working with fractions" },
        { title: "Decimals", url: "https://www.khanacademy.org/math/arithmetic/arith-decimals", description: "Learn about decimal numbers and operations" },
        { title: "Algebra Basics", url: "https://www.khanacademy.org/math/algebra-basics", description: "Introduction to algebraic thinking" },
        { title: "Geometry", url: "https://www.khanacademy.org/math/basic-geometry", description: "Shapes, angles, and spatial reasoning" },
      ]
    },
    "Science": {
      lessons: [
        { title: "Biology Basics", url: "https://www.khanacademy.org/science/biology", description: "Life science fundamentals" },
        { title: "Chemistry Introduction", url: "https://www.khanacademy.org/science/chemistry", description: "Matter, atoms, and chemical reactions" },
        { title: "Physics Concepts", url: "https://www.khanacademy.org/science/physics", description: "Motion, energy, and forces" },
        { title: "Earth Science", url: "https://www.khanacademy.org/science/cosmology-and-astronomy", description: "Our planet and the universe" },
        { title: "Scientific Method", url: "https://www.khanacademy.org/science/high-school-biology/hs-biology-foundations", description: "How scientists think and work" },
      ]
    },
    "English": {
      lessons: [
        { title: "Reading Comprehension", url: "https://www.khanacademy.org/humanities/reading-comprehension", description: "Understanding and analyzing texts" },
        { title: "Grammar Fundamentals", url: "https://www.khanacademy.org/humanities/grammar", description: "Parts of speech and sentence structure" },
        { title: "Writing Skills", url: "https://www.khanacademy.org/humanities/grammar/parts-of-speech-the-noun", description: "Essays, stories, and creative writing" },
        { title: "Vocabulary Building", url: "https://www.khanacademy.org/test-prep/sat/sat-reading-writing-practice", description: "Expand your word knowledge" },
        { title: "Literature Analysis", url: "https://www.khanacademy.org/humanities/ap-english-literature", description: "Understanding themes and literary devices" },
      ]
    },
    "History": {
      lessons: [
        { title: "World History", url: "https://www.khanacademy.org/humanities/world-history", description: "Major civilizations and events" },
        { title: "US History", url: "https://www.khanacademy.org/humanities/us-history", description: "American historical development" },
        { title: "Geography", url: "https://www.khanacademy.org/humanities/geography", description: "Countries, capitals, and cultures" },
        { title: "Civics", url: "https://www.khanacademy.org/humanities/us-government-and-civics", description: "Government and citizenship" },
        { title: "Ancient Civilizations", url: "https://www.khanacademy.org/humanities/world-history/world-history-beginnings", description: "Early human societies" },
      ]
    }
  };

  const handleSubjectClick = (subject: Subject) => {
    // Navigate to internal lesson system
    navigate(`/subjects/${encodeURIComponent(subject.name)}/lessons`);
  };

  const handleLessonClick = (url: string) => {
    window.open(url, '_blank');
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
                <CardContent className="p-4 text-center">
                  <div className="text-4xl mb-3">{subject.icon}</div>
                  <h3 className="font-semibold text-gray-800 dark:text-white mb-2">{subject.name}</h3>
                  
                  {/* Progress Bar */}
                  <div className="mb-3">
                    <Progress value={progressPercent} className="h-2" />
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {Math.round(progressPercent)}% Complete
                    </p>
                  </div>

                  {/* Level Badge */}
                  <Badge variant="secondary" className="text-xs mb-2">
                    Level {subjectProgress?.level || 1}
                  </Badge>

                  {/* XP Display */}
                  <div className="flex items-center justify-center mb-3 text-xs text-purple-600">
                    <Trophy className="w-3 h-3 mr-1" />
                    {subjectProgress?.xp || 0} XP
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-1 mb-2">
                    <Button 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/subjects/${encodeURIComponent(subject.name)}/lessons`);
                      }}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xs py-1"
                      size="sm"
                    >
                      📚 Lessons
                    </Button>
                    <Button 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/subjects/${encodeURIComponent(subject.name)}/games`);
                      }}
                      className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white text-xs py-1"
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
                      className="w-full text-xs py-1 border-orange-300 text-orange-600 hover:bg-orange-50"
                      size="sm"
                    >
                      🎯 Take Placement Test
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Curriculum Lessons Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
            <BookOpen className="w-5 h-5 mr-2" />
            Available Lessons
          </h2>
          
          {Object.entries(curriculumContent).map(([subjectName, content]) => (
            <Card key={subjectName}>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-3 text-purple-700 dark:text-purple-300">
                  {subjectName} Curriculum
                </h3>
                <div className="space-y-3">
                  {content.lessons.map((lesson, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                      onClick={() => handleLessonClick(lesson.url)}
                      data-testid={`lesson-${subjectName}-${index}`}
                    >
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800 dark:text-white">{lesson.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{lesson.description}</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-purple-600 ml-2" />
                    </div>
                  ))}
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