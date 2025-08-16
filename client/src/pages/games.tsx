import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Coins, Star, Filter } from "lucide-react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { AIAssistant } from "@/components/ai-assistant";
import { GameCard } from "@/components/game-card";
import { GameRouter } from "@/components/GameRouter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Game, User } from "@/lib/types";

export default function Games() {
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [currentGame, setCurrentGame] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch user data for coins display
  const { data: userData } = useQuery<{ user: User }>({
    queryKey: ["/api/auth/me"],
  });

  // Fetch games
  const { data: gamesData, isLoading } = useQuery<{ games: Game[] }>({
    queryKey: ["/api/games", selectedSubject !== "all" ? selectedSubject : ""],
  });

  // Start game session mutation
  const startGameMutation = useMutation({
    mutationFn: async (gameId: string) => {
      const response = await apiRequest("POST", "/api/study-sessions", {
        sessionType: 'game',
        duration: 0,
        xpGained: 0,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Game Started!",
        description: "Good luck and have fun learning!",
      });
    },
  });

  const handlePlayGame = (game: Game) => {
    startGameMutation.mutate(game.id);
    setCurrentGame(game.id);
  };

  const handleBackToGames = () => {
    setCurrentGame(null);
  };

  const filteredGames = gamesData?.games || [];
  const subjectSet = new Set(filteredGames.map(game => game.subject));
  const subjects = Array.from(subjectSet);

  // If a game is selected, show the game router
  if (currentGame) {
    return (
      <GameRouter 
        gameId={currentGame} 
        onBack={handleBackToGames}
        currentStreak={userData?.user?.streak || 0}
      />
    );
  }

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-yellow-500 content-safe-wide text-white page-header">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Game Center</h1>
            <p className="text-sm opacity-90">Challenge yourself and earn rewards!</p>
          </div>
          <div className="flex items-center space-x-2 bg-white bg-opacity-20 rounded-lg px-3 py-2">
            <Coins className="w-5 h-5 text-yellow-300" />
            <span className="font-bold" data-testid="text-coins">
              {userData?.user?.coins?.toLocaleString() || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="page-content">
        <div className="section-spacing content-safe-wide">
          {/* Featured Game */}
          <div className="-mt-6">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg">Quiz Battle</h3>
                  <p className="text-sm opacity-90">Math • Grade 8</p>
                  <p className="text-xs opacity-80">Live opponents: 47</p>
                </div>
                <Button
                  className="bg-white text-indigo-600 hover:bg-gray-100 mobile-button"
                  onClick={() => {
                    toast({
                      title: "Coming Soon!",
                      description: "Multiplayer battles are being developed.",
                    });
                  }}
                  data-testid="button-featured-game"
                >
                  PLAY NOW
                </Button>
              </div>
            </div>
          </div>

          {/* Games List */}
          <div className="bottom-safe-area">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-primary-contrast">Available Games</h2>
              <div className="flex items-center space-x-3">
                <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger className="w-32" data-testid="select-subject-filter">
                    <SelectValue placeholder="All subjects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    {Array.from(subjects).map((subject) => (
                      <SelectItem key={subject} value={subject}>
                        {subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="card-spacing">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="mobile-card animate-pulse">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredGames.length === 0 ? (
              <div className="mobile-card text-center py-12">
                <i className="fas fa-gamepad text-6xl text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-lg font-semibold text-secondary-contrast mb-2">
                  No Games Available
                </h3>
                <p className="text-muted-contrast">
                  {selectedSubject !== "all" 
                    ? `No games found for ${selectedSubject}`
                    : "Games are being prepared for your grade level"}
                </p>
              </div>
            ) : (
              <div className="card-spacing">
                {/* Educational Games */}
                <GameCard
                  name="Speed Quiz"
                  subject="General Knowledge"
                  icon="⚡"
                  duration={1}
                  xpReward={50}
                  rating={4.8}
                  players={2847}
                  onPlay={() => setCurrentGame('speed-quiz')}
                />
                <GameCard
                  name="Memory Match"
                  subject="Study Skills"
                  icon="🧠"
                  duration={5}
                  xpReward={75}
                  rating={4.6}
                  players={1923}
                  onPlay={() => setCurrentGame('memory-match')}
                />
                <GameCard
                  name="Tower Defense"
                  subject="Math & Science"
                  icon="🏰"
                  duration={8}
                  xpReward={100}
                  rating={4.7}
                  players={3456}
                  onPlay={() => setCurrentGame('tower-defense')}
                />
                <GameCard
                  name="Guess the Picture"
                  subject="Visual Learning"
                  icon="📸"
                  duration={6}
                  xpReward={80}
                  rating={4.5}
                  players={1654}
                  onPlay={() => setCurrentGame('guess-picture')}
                />
                <GameCard
                  name="Streak Saver"
                  subject="Quick Challenge"
                  icon="🔥"
                  duration={1}
                  xpReward={120}
                  rating={4.9}
                  players={892}
                  onPlay={() => setCurrentGame('streak-saver')}
                />
                
                {/* Backend Games (if any) */}
                {filteredGames.map((game) => (
                  <GameCard
                    key={game.id}
                    name={game.name}
                    subject={game.subject}
                    icon={game.icon}
                    duration={game.duration}
                    xpReward={game.xpReward}
                    rating={game.rating}
                    players={game.players}
                    onPlay={() => handlePlayGame(game)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <BottomNavigation />
      <AIAssistant currentPage="games" context="User browsing educational games. Available games: Speed Quiz, Memory Match, Tower Defense, Guess Picture, Streak Saver" />
    </div>
  );
}
