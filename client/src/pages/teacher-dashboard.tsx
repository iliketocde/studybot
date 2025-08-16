import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/PageTransition";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  GamepadIcon, 
  Plus, 
  Play, 
  Copy, 
  Trophy,
  BookOpen,
  ClipboardList
} from "lucide-react";

interface Class {
  id: string;
  className: string;
  classCode: string;
  gradeLevel: string;
  subject: string;
  maxStudents: number;
  isActive: boolean;
  students?: User[];
}

interface User {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  xp: number;
}

interface LiveGame {
  id: string;
  gameCode: string;
  gameType: string;
  title: string;
  subject: string;
  status: 'waiting' | 'active' | 'completed';
  createdAt: string;
  participants?: any[];
}

export default function TeacherDashboard() {
  const { toast } = useToast();
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  // Get teacher's classes
  const { data: classesData, isLoading: classesLoading } = useQuery({
    queryKey: ["/api/classes/my"],
  });

  // Get students for selected class
  const { data: studentsData, isLoading: studentsLoading } = useQuery({
    queryKey: ["/api/classes", selectedClassId, "students"],
    enabled: !!selectedClassId,
  });

  // Create live game mutation
  const createLiveGameMutation = useMutation({
    mutationFn: async (gameData: any) => {
      const response = await apiRequest("POST", "/api/live-games", gameData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Live Game Created! 🎮",
        description: `Game code: ${data.gameCode}. Share this with your students.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/live-games"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Create Game",
        description: error.message || "Something went wrong.",
        variant: "destructive",
      });
    },
  });

  const copyClassCode = (classCode: string) => {
    navigator.clipboard.writeText(classCode);
    toast({
      title: "Class Code Copied!",
      description: `Students can join with code: ${classCode}`,
    });
  };

  const copyGameCode = (gameCode: string) => {
    navigator.clipboard.writeText(gameCode);
    toast({
      title: "Game Code Copied!",
      description: `Students can join with code: ${gameCode}`,
    });
  };

  const createQuickGame = (gameType: string) => {
    createLiveGameMutation.mutate({
      gameType,
      title: `Quick ${gameType} Game`,
      subject: "General",
      questions: generateQuickQuestions(gameType),
      settings: { timeLimit: 60, difficulty: "medium" },
      classId: selectedClassId,
    });
  };

  const generateQuickQuestions = (gameType: string) => {
    const mathQuestions = [
      { question: "What is 7 × 8?", options: ["54", "56", "58", "60"], correct: 1 },
      { question: "What is 144 ÷ 12?", options: ["11", "12", "13", "14"], correct: 1 },
      { question: "What is 25% of 80?", options: ["15", "20", "25", "30"], correct: 1 },
    ];

    const scienceQuestions = [
      { question: "What planet is closest to the Sun?", options: ["Venus", "Mercury", "Earth", "Mars"], correct: 1 },
      { question: "What gas do plants absorb during photosynthesis?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], correct: 2 },
      { question: "How many bones are in an adult human body?", options: ["204", "206", "208", "210"], correct: 1 },
    ];

    return gameType === "Math Quiz" ? mathQuestions : scienceQuestions;
  };

  const classes = (classesData as any)?.classes || [];
  const students = (studentsData as any)?.students || [];

  return (
    <div className="mobile-container">
      <div className="status-bar">
        <span>9:41</span>
        <span>Teacher Dashboard</span>
        <span>🔋 📶</span>
      </div>

      <PageTransition>
        <div className="p-6 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Teacher Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your classes and create live learning games
            </p>
          </div>

          {/* Class Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BookOpen className="w-5 h-5 mr-2" />
                My Classes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {classesLoading ? (
                <div className="text-center py-4">
                  <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p>Loading classes...</p>
                </div>
              ) : classes.length === 0 ? (
                <div className="text-center py-8">
                  <ClipboardList className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No classes found</p>
                  <p className="text-sm text-gray-400">Create your first class to get started</p>
                </div>
              ) : (
                <StaggerContainer className="space-y-3">
                  {classes.map((cls: Class, index: number) => (
                    <StaggerItem key={cls.id} index={index}>
                      <div 
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                          selectedClassId === cls.id 
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                        }`}
                        onClick={() => setSelectedClassId(cls.id)}
                        data-testid={`class-${cls.id}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-gray-800 dark:text-white">
                              {cls.className}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {cls.gradeLevel} • {cls.subject}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyClassCode(cls.classCode);
                            }}
                            data-testid={`copy-class-code-${cls.id}`}
                          >
                            <Copy className="w-4 h-4 mr-1" />
                            {cls.classCode}
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">
                            <Users className="w-3 h-3 mr-1" />
                            {cls.students?.length || 0} students
                          </Badge>
                          <Badge variant={cls.isActive ? "default" : "destructive"}>
                            {cls.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )}
            </CardContent>
          </Card>

          {/* Selected Class Students */}
          {selectedClassId && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Students in Class
                </CardTitle>
              </CardHeader>
              <CardContent>
                {studentsLoading ? (
                  <div className="text-center py-4">
                    <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p>Loading students...</p>
                  </div>
                ) : students.length === 0 ? (
                  <div className="text-center py-6">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No students enrolled yet</p>
                    <p className="text-sm text-gray-400">Share your class code with students to get started</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {students.map((student: User) => (
                      <div key={student.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {student.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 dark:text-white">{student.name}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">@{student.username}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center">
                            <Trophy className="w-4 h-4 text-yellow-500 mr-1" />
                            <span className="text-sm font-medium">{student.xp} XP</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Quick Games Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <GamepadIcon className="w-5 h-5 mr-2" />
                Quick Live Games
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Start an instant game for your students
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => createQuickGame("Math Quiz")}
                  disabled={createLiveGameMutation.isPending}
                  className="h-20 flex flex-col items-center justify-center bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                  data-testid="create-math-quiz"
                >
                  <Play className="w-6 h-6 mb-1" />
                  <span className="text-sm">Math Quiz</span>
                </Button>

                <Button
                  onClick={() => createQuickGame("Science Quiz")}
                  disabled={createLiveGameMutation.isPending}
                  className="h-20 flex flex-col items-center justify-center bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                  data-testid="create-science-quiz"
                >
                  <Play className="w-6 h-6 mb-1" />
                  <span className="text-sm">Science Quiz</span>
                </Button>

                <Button
                  onClick={() => createQuickGame("Memory Match")}
                  disabled={createLiveGameMutation.isPending}
                  className="h-20 flex flex-col items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  data-testid="create-memory-game"
                >
                  <Play className="w-6 h-6 mb-1" />
                  <span className="text-sm">Memory Game</span>
                </Button>

                <Button
                  onClick={() => createQuickGame("Speed Quiz")}
                  disabled={createLiveGameMutation.isPending}
                  className="h-20 flex flex-col items-center justify-center bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                  data-testid="create-speed-quiz"
                >
                  <Play className="w-6 h-6 mb-1" />
                  <span className="text-sm">Speed Quiz</span>
                </Button>
              </div>

              {createLiveGameMutation.isPending && (
                <div className="mt-4 text-center">
                  <div className="w-6 h-6 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Creating game...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {!selectedClassId && (
            <div className="text-center py-8">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">Select a class to see students and create games</p>
              <p className="text-sm text-gray-400">Choose one of your classes above to get started</p>
            </div>
          )}
        </div>
      </PageTransition>
    </div>
  );
}