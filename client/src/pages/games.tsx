import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Coins, Star, Filter } from "lucide-react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { GameCard } from "@/components/game-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Game, User } from "@/lib/types";

export default function Games() {
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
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
    // In a real implementation, this would navigate to the actual game
    console.log(`Playing ${game.name}`);
  };

  const filteredGames = gamesData?.games || [];
  const subjects = [...new Set(filteredGames.map(game => game.subject))];

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-yellow-500 px-6 py-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Game Center</h1>
          <div className="flex items-center space-x-2">
            <Coins className="w-5 h-5 text-yellow-300" />
            <span className="font-bold" data-testid="text-coins">
              {userData?.user?.coins?.toLocaleString() || 0}
            </span>
          </div>
        </div>
        <p className="text-sm opacity-90">Challenge yourself and earn rewards!</p>
      </div>

      {/* Featured Game */}
      <div className="px-6 -mt-6 mb-6">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">Quiz Battle</h3>
              <p className="text-sm opacity-90">Math • Grade 8</p>
              <p className="text-xs opacity-80 mt-1">Live opponents: 47</p>
            </div>
            <div className="text-center">
              <Button
                className="bg-white text-indigo-600 hover:bg-gray-100 px-4 py-2 rounded-lg font-semibold text-sm"
                onClick={() => {
                  // Featured game action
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
      </div>

      {/* Filter Section */}
      <div className="px-6 mb-6">
        <div className="flex items-center space-x-3">
          <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <Select value={selectedSubject} onValueChange={setSelectedSubject}>
            <SelectTrigger className="w-40" data-testid="select-subject-filter">
              <SelectValue placeholder="All subjects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {subjects.map((subject) => (
                <SelectItem key={subject} value={subject}>
                  {subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Games List */}
      <div className="px-6 bottom-safe-area">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm animate-pulse">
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
          <div className="text-center py-12">
            <i className="fas fa-gamepad text-6xl text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">
              No Games Available
            </h3>
            <p className="text-gray-500 dark:text-gray-500">
              {selectedSubject !== "all" 
                ? `No games found for ${selectedSubject}`
                : "Games are being prepared for your grade level"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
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

      <BottomNavigation />
    </div>
  );
}
