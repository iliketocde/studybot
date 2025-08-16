import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BottomNavigation } from "@/components/bottom-navigation";
import { AIAssistant } from "@/components/ai-assistant";
import { PlatformerGame } from "@/components/PlatformerGame";
import { ReadingBooks } from "@/components/ReadingBooks";
import { PageTransition, StaggerContainer, StaggerItem, HoverCard } from "@/components/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Game, User } from "@shared/schema";
import { Trophy, Users, Clock, Star, Play, ArrowLeft, BookOpen, Gamepad2, Filter } from "lucide-react";

type GameMode = 'menu' | 'platformer' | 'reading' | 'quiz' | 'memory';

// Original game definitions
const originalGames = [
  {
    id: 'speed-quiz',
    name: 'Speed Quiz Challenge',
    title: 'Speed Quiz Challenge',
    description: 'Quick-fire questions to test your knowledge',
    subject: 'Math',
    type: 'quiz',
    icon: '🧠',
    duration: 5,
    xpReward: 75,
    maxScore: 100,
    rating: 4.5,
    players: 1250,
    playCount: 15600,
    difficulty: 'Easy'
  },
  {
    id: 'memory-match',
    name: 'Memory Match',
    title: 'Memory Match',
    description: 'Match pairs and improve your memory',
    subject: 'Science',
    type: 'memory',
    icon: '🧩',
    duration: 8,
    xpReward: 60,
    maxScore: 120,
    rating: 4.2,
    players: 980,
    playCount: 12400,
    difficulty: 'Medium'
  },
  {
    id: 'word-builder',
    name: 'Word Builder',
    title: 'Word Builder',
    description: 'Create words and expand your vocabulary',
    subject: 'English',
    type: 'speed',
    icon: '⚡',
    duration: 10,
    xpReward: 90,
    maxScore: 150,
    rating: 4.7,
    players: 1560,
    playCount: 18700,
    difficulty: 'Hard'
  },
  {
    id: 'math-ninja',
    name: 'Math Ninja',
    title: 'Math Ninja',
    description: 'Slice through math problems with speed',
    subject: 'Math',
    type: 'speed',
    icon: '🥷',
    duration: 7,
    xpReward: 85,
    maxScore: 200,
    rating: 4.8,
    players: 2100,
    playCount: 25300,
    difficulty: 'Medium'
  },
  {
    id: 'science-lab',
    name: 'Virtual Science Lab',
    title: 'Virtual Science Lab',
    description: 'Conduct experiments in a safe virtual environment',
    subject: 'Science',
    type: 'quiz',
    icon: '🔬',
    duration: 15,
    xpReward: 120,
    maxScore: 180,
    rating: 4.6,
    players: 890,
    playCount: 11200,
    difficulty: 'Hard'
  },
  {
    id: 'grammar-detective',
    name: 'Grammar Detective',
    title: 'Grammar Detective',
    description: 'Solve grammar mysteries and improve your skills',
    subject: 'English',
    type: 'quiz',
    icon: '🕵️',
    duration: 12,
    xpReward: 95,
    maxScore: 160,
    rating: 4.4,
    players: 720,
    playCount: 9800,
    difficulty: 'Medium'
  },
  {
    id: 'advanced-math-challenge',
    name: 'Advanced Math Challenge',
    title: 'Advanced Math Challenge',
    description: 'AI-powered adaptive mathematics with real-time difficulty adjustment',
    subject: 'Math',
    type: 'advanced',
    icon: '🧮',
    duration: 15,
    xpReward: 150,
    maxScore: 500,
    rating: 4.9,
    players: 2200,
    playCount: 28500,
    difficulty: 'Advanced'
  },
  {
    id: 'physics-simulator',
    name: 'Physics Simulator',
    title: 'Physics Simulator',
    description: 'Interactive physics experiments with real-time simulations',
    subject: 'Science',
    type: 'simulation',
    icon: '⚛️',
    duration: 20,
    xpReward: 200,
    maxScore: 600,
    rating: 4.8,
    players: 1850,
    playCount: 24700,
    difficulty: 'Expert'
  },
  {
    id: 'ai-word-builder',
    name: 'AI Word Builder',
    title: 'AI Word Builder',
    description: 'Advanced vocabulary challenge with AI adaptation and etymology',
    subject: 'English',
    type: 'advanced',
    icon: '📚',
    duration: 12,
    xpReward: 120,
    maxScore: 400,
    rating: 4.7,
    players: 1600,
    playCount: 19800,
    difficulty: 'Advanced'
  }
];

export default function Games() {
  const [currentGame, setCurrentGame] = useState<GameMode>('menu');
  const [selectedSubject, setSelectedSubject] = useState('Math');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const { data: userData } = useQuery<{ user: User }>({
    queryKey: ["/api/auth/me"],
  });

  const { data: gamesData, isLoading } = useQuery<{ games: Game[] }>({
    queryKey: ["/api/games"],
  });

  const user = userData?.user;
  const games = gamesData?.games || [];
  
  // Combine all games (database + original)
  const allGames = [...games, ...originalGames];
  
  // Filter games based on selected filters
  const filteredGames = allGames.filter(game => {
    const matchesSubject = subjectFilter === 'all' || game.subject === subjectFilter;
    const matchesDifficulty = difficultyFilter === 'all' || game.difficulty === difficultyFilter;
    return matchesSubject && matchesDifficulty;
  });
  
  // Get unique subjects and difficulties for filter options
  const subjects = ['all', ...Array.from(new Set(allGames.map(game => game.subject)))];
  const difficulties = ['all', ...Array.from(new Set(allGames.map(game => game.difficulty)))];

  const handleGameComplete = (score: number) => {
    // Award XP and coins based on performance
    const xpGained = Math.round(score * 1.5);
    const coinsGained = Math.round(score / 10);
    
    // Show celebration
    console.log(`Game completed! Score: ${score}, XP: ${xpGained}, Coins: ${coinsGained}`);
    
    // Return to menu
    setTimeout(() => {
      setCurrentGame('menu');
    }, 3000);
  };

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading games...</p>
          </div>
        </div>
      </div>
    );
  }

  // Game Views
  if (currentGame === 'platformer') {
    return (
      <div className="mobile-container">
        <div className="status-bar">
          <span>9:41</span>
          <span>StudyQuest Games</span>
          <span>🔋 📶</span>
        </div>

        <PageTransition>
          <div className="p-4 space-y-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentGame('menu')}
                data-testid="button-back-to-menu"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <h1 className="text-xl font-bold">Math Platformer Adventure</h1>
            </div>

            <PlatformerGame 
              subject={selectedSubject}
              onComplete={handleGameComplete}
            />
          </div>
        </PageTransition>

        <BottomNavigation />
        <AIAssistant currentPage="games" context="User playing 2D platformer math game" />
      </div>
    );
  }

  if (currentGame === 'reading') {
    return (
      <div className="mobile-container">
        <div className="status-bar">
          <span>9:41</span>
          <span>StudyQuest Reading</span>
          <span>🔋 📶</span>
        </div>

        <PageTransition>
          <div className="p-4 space-y-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentGame('menu')}
                data-testid="button-back-to-menu"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <h1 className="text-xl font-bold">Reading Adventure</h1>
            </div>

            <ReadingBooks 
              grade={user?.grade || "3rd"}
              onComplete={handleGameComplete}
            />
          </div>
        </PageTransition>

        <BottomNavigation />
        <AIAssistant currentPage="games" context="User reading interactive books" />
      </div>
    );
  }

  // Main Games Menu
  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest Games</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 content-safe-wide text-white page-header">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Learning Games</h1>
          <p className="text-purple-100 text-sm">Play, learn, and have fun!</p>
        </div>
        
        {/* Filters */}
        <div className="mt-6 flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filters:</span>
          </div>
          
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger className="w-32 h-8 text-xs bg-white bg-opacity-20 border-white border-opacity-30 text-white">
              <SelectValue placeholder="Subject" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map(subject => (
                <SelectItem key={subject} value={subject}>
                  {subject === 'all' ? 'All Subjects' : subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
            <SelectTrigger className="w-32 h-8 text-xs bg-white bg-opacity-20 border-white border-opacity-30 text-white">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              {difficulties.map(difficulty => (
                <SelectItem key={difficulty} value={difficulty}>
                  {difficulty === 'all' ? 'All Levels' : difficulty}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <PageTransition>
        <div className="page-content space-y-6">
          {/* User Stats */}
          {user && (
            <StaggerContainer>
              <StaggerItem>
                <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center">
                          <Trophy className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800 dark:text-white">Welcome back, {user.name}!</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Level {Math.floor(user.xp / 100) + 1} • Grade {user.grade}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1 text-yellow-600">
                          <Star className="w-4 h-4" />
                          <span className="font-bold">{user.coins}</span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{user.xp} XP</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            </StaggerContainer>
          )}

          {/* Featured Games */}
          <StaggerContainer>
            <StaggerItem>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Featured Adventures</h2>
            </StaggerItem>

            <div className="grid gap-4">
              {/* 2D Platformer Game */}
              <StaggerItem>
                <HoverCard>
                  <Card 
                    className="cursor-pointer border-2 hover:border-purple-300 transition-all duration-300"
                    onClick={() => setCurrentGame('platformer')}
                    data-testid="game-platformer"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="text-3xl">🎮</div>
                            <div>
                              <h3 className="text-lg font-bold text-gray-800 dark:text-white">Math Platformer Adventure</h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Jump, collect, and solve math problems!</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2 mb-3">
                            <Badge variant="secondary">
                              <Gamepad2 className="w-3 h-3 mr-1" />
                              2D Platformer
                            </Badge>
                            <Badge variant="outline">Math</Badge>
                            <Badge variant="outline">New!</Badge>
                          </div>

                          <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
                            <div className="flex items-center space-x-1">
                              <Clock className="w-3 h-3" />
                              <span>10-15 min</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Trophy className="w-3 h-3" />
                              <span>50-100 XP</span>
                            </div>
                          </div>
                        </div>
                        <Play className="w-8 h-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>
                </HoverCard>
              </StaggerItem>

              {/* Reading Game */}
              <StaggerItem>
                <HoverCard>
                  <Card 
                    className="cursor-pointer border-2 hover:border-purple-300 transition-all duration-300"
                    onClick={() => setCurrentGame('reading')}
                    data-testid="game-reading"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="text-3xl">📚</div>
                            <div>
                              <h3 className="text-lg font-bold text-gray-800 dark:text-white">Reading Adventures</h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Original stories with comprehension questions</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2 mb-3">
                            <Badge variant="secondary">
                              <BookOpen className="w-3 h-3 mr-1" />
                              Interactive Stories
                            </Badge>
                            <Badge variant="outline">Reading</Badge>
                            <Badge variant="outline">Grade {user?.grade || "3rd"}</Badge>
                          </div>

                          <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
                            <div className="flex items-center space-x-1">
                              <Clock className="w-3 h-3" />
                              <span>5-10 min</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Trophy className="w-3 h-3" />
                              <span>30-80 XP</span>
                            </div>
                          </div>
                        </div>
                        <Play className="w-8 h-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>
                </HoverCard>
              </StaggerItem>

              {/* All Games (Filtered) */}
              {filteredGames.map((game, index) => {
                // Skip the featured games that are already shown above
                if (game.id === 'platformer' || game.id === 'reading') return null;
                
                return (
                  <StaggerItem key={game.id}>
                    <HoverCard>
                      <Card className="cursor-pointer border-2 hover:border-purple-300 transition-all duration-300">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-3">
                                <div className="text-3xl">
                                  {(game as any).icon || (
                                    (game as any).type === 'quiz' ? '🧠' : 
                                    (game as any).type === 'memory' ? '🧩' : 
                                    (game as any).type === 'speed' ? '⚡' : '🎯'
                                  )}
                                </div>
                                <div>
                                  <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                                    {(game as any).title || game.name}
                                  </h3>
                                  <p className="text-sm text-gray-600 dark:text-gray-400">{game.description}</p>
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-2 mb-3">
                                {(game as any).type && <Badge variant="secondary">{(game as any).type}</Badge>}
                                <Badge variant="outline">{game.subject}</Badge>
                                <Badge variant="outline">{game.difficulty}</Badge>
                              </div>

                              <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-3 h-3" />
                                  <span>{game.duration} min</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Trophy className="w-3 h-3" />
                                  <span>{(game as any).maxScore || game.xpReward} XP</span>
                                </div>
                                {(game as any).playCount && (
                                  <div className="flex items-center space-x-1">
                                    <Users className="w-3 h-3" />
                                    <span>{(game as any).playCount} plays</span>
                                  </div>
                                )}
                                {(game as any).rating && (
                                  <div className="flex items-center space-x-1">
                                    <Star className="w-3 h-3" />
                                    <span>{(game as any).rating}/5</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <Play className="w-8 h-8 text-purple-600" />
                          </div>
                        </CardContent>
                      </Card>
                    </HoverCard>
                  </StaggerItem>
                );
              })}
              
              {/* No games found message */}
              {filteredGames.filter(game => game.id !== 'platformer' && game.id !== 'reading').length === 0 && (
                <StaggerItem>
                  <Card className="bg-gray-50 dark:bg-gray-800/50 border-dashed border-2">
                    <CardContent className="text-center p-8">
                      <div className="text-4xl mb-3">🔍</div>
                      <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">No Games Found</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Try adjusting your filters to see more games.
                      </p>
                      <div className="flex justify-center space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSubjectFilter('all')}
                        >
                          Reset Subject
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setDifficultyFilter('all')}
                        >
                          Reset Difficulty
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              )}
            </div>
          </StaggerContainer>

          {/* Coming Soon */}
          <StaggerContainer>
            <StaggerItem>
              <Card className="bg-gray-50 dark:bg-gray-800/50 border-dashed border-2">
                <CardContent className="text-center p-8">
                  <div className="text-4xl mb-3">🚀</div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">More Games Coming Soon!</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    We're working on exciting new learning adventures for you!
                  </p>
                </CardContent>
              </Card>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </PageTransition>

      <BottomNavigation />
      <AIAssistant currentPage="games" context="User browsing learning games and activities" />
    </div>
  );
}