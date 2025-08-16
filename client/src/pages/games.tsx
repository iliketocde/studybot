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
import { Game, User } from "@shared/schema";
import { Trophy, Users, Clock, Star, Play, ArrowLeft, BookOpen, Gamepad2 } from "lucide-react";

type GameMode = 'menu' | 'platformer' | 'reading' | 'quiz' | 'memory';

export default function Games() {
  const [currentGame, setCurrentGame] = useState<GameMode>('menu');
  const [selectedSubject, setSelectedSubject] = useState('Math');

  const { data: userData } = useQuery<{ user: User }>({
    queryKey: ["/api/auth/me"],
  });

  const { data: gamesData, isLoading } = useQuery<{ games: Game[] }>({
    queryKey: ["/api/games"],
  });

  const user = userData?.user;
  const games = gamesData?.games || [];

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

              {/* Traditional Games */}
              {games.slice(0, 3).map((game, index) => (
                <StaggerItem key={game.id}>
                  <HoverCard>
                    <Card className="cursor-pointer border-2 hover:border-purple-300 transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <div className="text-3xl">
                                {game.type === 'quiz' ? '🧠' : 
                                 game.type === 'memory' ? '🧩' : 
                                 game.type === 'speed' ? '⚡' : '🎯'}
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-gray-800 dark:text-white">{game.title}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{game.description}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2 mb-3">
                              <Badge variant="secondary">{game.type}</Badge>
                              <Badge variant="outline">{game.subject}</Badge>
                              <Badge variant="outline">Level {game.difficulty}</Badge>
                            </div>

                            <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
                              <div className="flex items-center space-x-1">
                                <Clock className="w-3 h-3" />
                                <span>{game.duration} min</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Trophy className="w-3 h-3" />
                                <span>{game.maxScore} XP</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Users className="w-3 h-3" />
                                <span>{game.playCount} plays</span>
                              </div>
                            </div>
                          </div>
                          <Play className="w-8 h-8 text-purple-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </HoverCard>
                </StaggerItem>
              ))}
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