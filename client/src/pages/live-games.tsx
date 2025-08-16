import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/PageTransition";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  GamepadIcon, 
  Users, 
  Play, 
  Clock,
  Trophy,
  Zap,
  Target,
  Hash
} from "lucide-react";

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

export default function LiveGames() {
  const { toast } = useToast();
  const [gameCode, setGameCode] = useState("");
  const [joinLoading, setJoinLoading] = useState(false);

  // Join game mutation
  const joinGameMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest("POST", "/api/live-games/join", { gameCode: code });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Joined Game! 🎮",
        description: `You've joined "${data.liveGame.title}". Get ready to play!`,
      });
      setGameCode("");
      queryClient.invalidateQueries({ queryKey: ["/api/live-games"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Join Game",
        description: error.message || "Game not found or already ended.",
        variant: "destructive",
      });
    },
  });

  const handleJoinGame = () => {
    if (!gameCode.trim()) {
      toast({
        title: "Game Code Required",
        description: "Please enter a game code to join.",
        variant: "destructive",
      });
      return;
    }

    joinGameMutation.mutate(gameCode.trim().toUpperCase());
  };

  const gameTypes = [
    {
      type: "Speed Quiz",
      icon: <Zap className="w-8 h-8" />,
      color: "from-yellow-500 to-orange-500",
      description: "Quick-fire questions against the clock",
      duration: "2-5 min",
    },
    {
      type: "Memory Match", 
      icon: <Target className="w-8 h-8" />,
      color: "from-purple-500 to-pink-500",
      description: "Match pairs and test your memory",
      duration: "3-7 min",
    },
    {
      type: "Math Quiz",
      icon: <Hash className="w-8 h-8" />,
      color: "from-blue-500 to-cyan-500", 
      description: "Solve math problems and earn points",
      duration: "5-10 min",
    },
    {
      type: "Science Quiz",
      icon: <Trophy className="w-8 h-8" />,
      color: "from-green-500 to-emerald-500",
      description: "Explore science facts and concepts",
      duration: "5-10 min",
    },
  ];

  return (
    <div className="mobile-container">
      <div className="status-bar">
        <span>9:41</span>
        <span>Live Games</span>
        <span>🔋 📶</span>
      </div>

      <PageTransition>
        <div className="p-6 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto">
              <GamepadIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              Live Games
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Join multiplayer games with your classmates in real-time
            </p>
          </div>

          {/* Join Game Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Play className="w-5 h-5 mr-2" />
                Join a Live Game
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Enter the game code your teacher shared
              </p>
              
              <div className="flex space-x-3">
                <Input
                  placeholder="Enter game code..."
                  value={gameCode}
                  onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                  onKeyPress={(e) => e.key === 'Enter' && handleJoinGame()}
                  className="text-center text-lg font-mono tracking-wider"
                  maxLength={6}
                  data-testid="input-game-code"
                />
                <Button
                  onClick={handleJoinGame}
                  disabled={joinGameMutation.isPending}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  data-testid="button-join-game"
                >
                  {joinGameMutation.isPending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Join"
                  )}
                </Button>
              </div>

              <div className="text-center">
                <p className="text-xs text-gray-500">
                  Game codes are 6 characters long (e.g., ABC123)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Game Types Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Available Game Types</CardTitle>
            </CardHeader>
            <CardContent>
              <StaggerContainer className="space-y-4">
                {gameTypes.map((game, index) => (
                  <StaggerItem key={game.type} index={index}>
                    <div className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <div className={`p-3 rounded-lg bg-gradient-to-r ${game.color} text-white`}>
                        {game.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 dark:text-white">
                          {game.type}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {game.description}
                        </p>
                        <div className="flex items-center mt-1">
                          <Clock className="w-4 h-4 text-gray-500 mr-1" />
                          <span className="text-xs text-gray-500">{game.duration}</span>
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </CardContent>
          </Card>

          {/* How to Play */}
          <Card>
            <CardHeader>
              <CardTitle>How to Play</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                    1
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white">Get the Code</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Your teacher will share a 6-character game code
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                    2
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white">Join the Game</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Enter the code above and wait for the teacher to start
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                    3
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white">Play & Learn</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Answer questions, earn points, and compete with classmates
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                    4
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white">Earn Rewards</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Get XP, coins, and badges based on your performance
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tips Section */}
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center">
                  <Trophy className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-blue-800 dark:text-blue-200">Pro Tips</h3>
              </div>
              <ul className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
                <li>• Stay focused and read questions carefully</li>
                <li>• Use the process of elimination for multiple choice</li>
                <li>• Don't rush - accuracy is more important than speed</li>
                <li>• Have fun and learn from your mistakes!</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    </div>
  );
}