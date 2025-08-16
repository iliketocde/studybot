import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LunaMascot, LunaCelebration } from "@/components/luna-mascot";
import { Trophy, Star, ArrowRight, RotateCcw } from "lucide-react";

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX: number;
  velocityY: number;
  onGround: boolean;
  facing: 'left' | 'right';
}

interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

interface Collectible {
  x: number;
  y: number;
  collected: boolean;
  emoji: string;
}

interface GameLevel {
  id: number;
  name: string;
  platforms: Platform[];
  collectibles: Collectible[];
  questions: {
    text: string;
    options: string[];
    correct: number;
    explanation: string;
  }[];
  goal: { x: number; y: number; width: number; height: number };
}

const GAME_LEVELS: GameLevel[] = [
  {
    id: 1,
    name: "Addition Adventure",
    platforms: [
      { x: 0, y: 380, width: 150, height: 20, color: "#8B5CF6" },
      { x: 200, y: 320, width: 100, height: 20, color: "#8B5CF6" },
      { x: 350, y: 260, width: 100, height: 20, color: "#8B5CF6" },
      { x: 500, y: 200, width: 150, height: 20, color: "#8B5CF6" },
    ],
    collectibles: [
      { x: 220, y: 290, collected: false, emoji: "🌟" },
      { x: 370, y: 230, collected: false, emoji: "💎" },
      { x: 520, y: 170, collected: false, emoji: "🏆" },
    ],
    questions: [
      {
        text: "What is 15 + 23?",
        options: ["35", "38", "41", "33"],
        correct: 1,
        explanation: "15 + 23 = 38. You can break it down: 15 + 20 = 35, then 35 + 3 = 38!"
      },
      {
        text: "What is 12 + 17?",
        options: ["28", "29", "30", "31"],
        correct: 1,
        explanation: "12 + 17 = 29. You can add: 12 + 10 = 22, then 22 + 7 = 29!"
      },
      {
        text: "What is 8 + 14?",
        options: ["20", "21", "22", "23"],
        correct: 2,
        explanation: "8 + 14 = 22. You can add: 8 + 10 = 18, then 18 + 4 = 22!"
      },
      {
        text: "What is 25 + 16?",
        options: ["39", "40", "41", "42"],
        correct: 2,
        explanation: "25 + 16 = 41. You can add: 25 + 15 = 40, then 40 + 1 = 41!"
      }
    ],
    goal: { x: 580, y: 160, width: 40, height: 40 }
  },
  {
    id: 2,
    name: "Subtraction Summit",
    platforms: [
      { x: 0, y: 380, width: 120, height: 20, color: "#10B981" },
      { x: 170, y: 340, width: 80, height: 20, color: "#10B981" },
      { x: 300, y: 280, width: 120, height: 20, color: "#10B981" },
      { x: 470, y: 220, width: 100, height: 20, color: "#10B981" },
      { x: 620, y: 160, width: 80, height: 20, color: "#10B981" },
    ],
    collectibles: [
      { x: 190, y: 310, collected: false, emoji: "⭐" },
      { x: 340, y: 250, collected: false, emoji: "🎯" },
      { x: 640, y: 130, collected: false, emoji: "🎪" },
    ],
    questions: [
      {
        text: "What is 84 - 29?",
        options: ["55", "65", "57", "63"],
        correct: 0,
        explanation: "84 - 29 = 55. One way: 84 - 30 = 54, then 54 + 1 = 55!"
      },
      {
        text: "What is 73 - 28?",
        options: ["44", "45", "46", "47"],
        correct: 1,
        explanation: "73 - 28 = 45. You can subtract: 73 - 30 = 43, then 43 + 2 = 45!"
      },
      {
        text: "What is 92 - 37?",
        options: ["54", "55", "56", "57"],
        correct: 1,
        explanation: "92 - 37 = 55. You can subtract: 92 - 40 = 52, then 52 + 3 = 55!"
      },
      {
        text: "What is 65 - 19?",
        options: ["45", "46", "47", "48"],
        correct: 1,
        explanation: "65 - 19 = 46. You can subtract: 65 - 20 = 45, then 45 + 1 = 46!"
      }
    ],
    goal: { x: 650, y: 120, width: 40, height: 40 }
  }
];

export function PlatformerGame({ subject = "Math", onComplete }: { subject?: string; onComplete?: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [currentLevel, setCurrentLevel] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'completed' | 'question'>('playing');
  const [showQuestion, setShowQuestion] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showLunaCelebration, setShowLunaCelebration] = useState(false);

  const [player, setPlayer] = useState<Player>({
    x: 50,
    y: 300,
    width: 20,
    height: 30,
    velocityX: 0,
    velocityY: 0,
    onGround: false,
    facing: 'right'
  });

  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});
  const [level, setLevel] = useState(GAME_LEVELS[0]);

  useEffect(() => {
    setLevel(GAME_LEVELS[currentLevel]);
    setPlayer(prev => ({ ...prev, x: 50, y: 300, velocityX: 0, velocityY: 0 }));
  }, [currentLevel]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    setKeys(prev => ({ ...prev, [e.key.toLowerCase()]: true }));
    if (e.key === ' ') e.preventDefault();
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    setKeys(prev => ({ ...prev, [e.key.toLowerCase()]: false }));
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  const checkCollisions = (newPlayer: Player, platforms: Platform[]) => {
    const collisions = { x: false, y: false, onGround: false };
    
    for (const platform of platforms) {
      if (newPlayer.x < platform.x + platform.width &&
          newPlayer.x + newPlayer.width > platform.x &&
          newPlayer.y < platform.y + platform.height &&
          newPlayer.y + newPlayer.height > platform.y) {
        
        // Landing on top of platform
        if (player.velocityY >= 0 && player.y <= platform.y - newPlayer.height) {
          newPlayer.y = platform.y - newPlayer.height;
          newPlayer.velocityY = 0;
          collisions.onGround = true;
        }
        // Hitting platform from below
        else if (player.velocityY < 0 && player.y >= platform.y + platform.height) {
          newPlayer.y = platform.y + platform.height;
          newPlayer.velocityY = 0;
        }
        // Side collisions
        else {
          if (player.x < platform.x) {
            newPlayer.x = platform.x - newPlayer.width;
          } else {
            newPlayer.x = platform.x + platform.width;
          }
          newPlayer.velocityX = 0;
        }
      }
    }
    
    return collisions;
  };

  const gameLoop = () => {
    if (gameState !== 'playing') return;

    setPlayer(prev => {
      let newPlayer = { ...prev };
      
      // Handle input
      if (keys['a'] || keys['arrowleft']) {
        newPlayer.velocityX = Math.max(newPlayer.velocityX - 0.5, -5);
        newPlayer.facing = 'left';
      } else if (keys['d'] || keys['arrowright']) {
        newPlayer.velocityX = Math.min(newPlayer.velocityX + 0.5, 5);
        newPlayer.facing = 'right';
      } else {
        newPlayer.velocityX *= 0.8; // Friction
      }
      
      if ((keys[' '] || keys['w'] || keys['arrowup']) && newPlayer.onGround) {
        newPlayer.velocityY = -12;
        newPlayer.onGround = false;
      }
      
      // Apply gravity
      newPlayer.velocityY += 0.5;
      if (newPlayer.velocityY > 10) newPlayer.velocityY = 10;
      
      // Update position
      newPlayer.x += newPlayer.velocityX;
      newPlayer.y += newPlayer.velocityY;
      
      // Check platform collisions
      const collisions = checkCollisions(newPlayer, level.platforms);
      newPlayer.onGround = collisions.onGround;
      
      // Boundary checks
      if (newPlayer.x < 0) newPlayer.x = 0;
      if (newPlayer.x > 750 - newPlayer.width) newPlayer.x = 750 - newPlayer.width;
      if (newPlayer.y > 400) {
        // Player fell - reset position
        newPlayer.x = 50;
        newPlayer.y = 300;
        newPlayer.velocityX = 0;
        newPlayer.velocityY = 0;
        setLives(prev => prev - 1);
      }
      
      return newPlayer;
    });

    // Check collectible collection
    setLevel(prev => ({
      ...prev,
      collectibles: prev.collectibles.map(collectible => {
        if (!collectible.collected &&
            player.x < collectible.x + 20 &&
            player.x + player.width > collectible.x &&
            player.y < collectible.y + 20 &&
            player.y + player.height > collectible.y) {
          setScore(s => s + 10);
          return { ...collectible, collected: true };
        }
        return collectible;
      })
    }));

    // Check goal reached
    if (player.x < level.goal.x + level.goal.width &&
        player.x + player.width > level.goal.x &&
        player.y < level.goal.y + level.goal.height &&
        player.y + player.height > level.goal.y) {
      setGameState('question');
      setShowQuestion(true);
    }

    animationRef.current = requestAnimationFrame(gameLoop);
  };

  useEffect(() => {
    animationRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [player, level, keys, gameState]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.fillStyle = '#E0E7FF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw platforms
    level.platforms.forEach(platform => {
      ctx.fillStyle = platform.color;
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      
      // Add platform glow effect
      ctx.shadowColor = platform.color;
      ctx.shadowBlur = 10;
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      ctx.shadowBlur = 0;
    });
    
    // Draw collectibles
    level.collectibles.forEach(collectible => {
      if (!collectible.collected) {
        ctx.font = '20px Arial';
        ctx.fillText(collectible.emoji, collectible.x, collectible.y + 15);
      }
    });
    
    // Draw goal
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(level.goal.x, level.goal.y, level.goal.width, level.goal.height);
    ctx.font = '30px Arial';
    ctx.fillText('🏁', level.goal.x + 5, level.goal.y + 30);
    
    // Draw player
    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Draw player face
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + 3, player.y + 5, 2, 2); // Eye
    ctx.fillRect(player.x + 15, player.y + 5, 2, 2); // Eye
    ctx.fillRect(player.x + 7, player.y + 15, 6, 2); // Mouth
  };

  useEffect(() => {
    draw();
  }, [player, level]);

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    const currentQuestion = level.questions[currentQuestionIndex];
    const correct = answerIndex === currentQuestion.correct;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(prev => prev + 50);
      setShowLunaCelebration(true);
      setTimeout(() => setShowLunaCelebration(false), 3000);
    }
  };

  const handleNextLevel = () => {
    if (isCorrect) {
      // Only progress if answer is correct
      if (currentLevel < GAME_LEVELS.length - 1) {
        setCurrentLevel(prev => prev + 1);
        setCurrentQuestionIndex(0); // Reset question index for new level
        setShowQuestion(false);
        setSelectedAnswer(null);
        setIsCorrect(null);
        setGameState('playing');
      } else {
        setGameState('completed');
        onComplete?.(score);
      }
    } else {
      // Show next question if answer is incorrect
      const nextQuestionIndex = currentQuestionIndex + 1;
      if (nextQuestionIndex < level.questions.length) {
        setCurrentQuestionIndex(nextQuestionIndex);
      } else {
        // If no more questions, cycle back to the first one
        setCurrentQuestionIndex(0);
      }
      setSelectedAnswer(null);
      setIsCorrect(null);
    }
  };

  const resetGame = () => {
    setCurrentLevel(0);
    setCurrentQuestionIndex(0);
    setScore(0);
    setLives(3);
    setGameState('playing');
    setShowQuestion(false);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setPlayer({
      x: 50,
      y: 300,
      width: 20,
      height: 30,
      velocityX: 0,
      velocityY: 0,
      onGround: false,
      facing: 'right'
    });
  };

  if (lives <= 0) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="text-center p-8">
          <div className="text-6xl mb-4">😵</div>
          <h2 className="text-2xl font-bold mb-4">Game Over!</h2>
          <p className="mb-6">Don't worry, learning takes practice!</p>
          <Button onClick={resetGame} className="bg-gradient-to-r from-purple-500 to-purple-600">
            <RotateCcw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (gameState === 'completed') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="text-center p-8">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold mb-4">Congratulations!</h2>
          <p className="mb-4">You completed all levels!</p>
          <p className="text-xl font-semibold mb-6">Final Score: {score} points</p>
          <Button onClick={resetGame} className="bg-gradient-to-r from-purple-500 to-purple-600">
            Play Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {/* Game Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Badge variant="secondary">Level {currentLevel + 1}</Badge>
          <Badge variant="outline">{level.name}</Badge>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-500" />
            <span className="font-semibold">{score}</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-red-500">❤️</span>
            <span>{lives}</span>
          </div>
        </div>
      </div>

      {/* Game Canvas */}
      <Card>
        <CardContent className="p-4">
          <canvas
            ref={canvasRef}
            width={750}
            height={400}
            className="border rounded-lg w-full bg-gradient-to-b from-blue-100 to-green-100"
            style={{ imageRendering: 'pixelated' }}
          />
          <div className="mt-4 text-sm text-gray-600 text-center">
            Use WASD or Arrow Keys to move • Spacebar to jump • Collect all items and reach the flag!
          </div>
        </CardContent>
      </Card>

      {/* Question Modal */}
      {showQuestion && (
        <Card className="border-2 border-purple-300">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Trophy className="w-5 h-5 mr-2" />
              Level Complete! Answer to Continue
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <LunaMascot 
                  mood="thinking" 
                  size="small" 
                  position="inline"
                  interactive={true}
                />
                <div>
                  <h3 className="text-lg font-semibold">{level.questions[currentQuestionIndex].text}</h3>
                </div>
              </div>
              <Badge variant="outline">Question {currentQuestionIndex + 1} of {level.questions.length}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {level.questions[currentQuestionIndex].options.map((option, index) => (
                <Button
                  key={index}
                  variant={selectedAnswer === index ? (isCorrect ? "default" : "destructive") : "outline"}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={selectedAnswer !== null}
                  className={selectedAnswer === index && isCorrect ? "bg-green-500 hover:bg-green-600" : ""}
                >
                  {option}
                </Button>
              ))}
            </div>
            
            {selectedAnswer !== null && (
              <div className={`p-4 rounded-lg ${isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <p className={`font-semibold ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                  {isCorrect ? '🎉 Correct!' : '❌ Not quite right! Try again!'}
                </p>
                <p className="text-sm mt-2">{level.questions[currentQuestionIndex].explanation}</p>
                <Button
                  onClick={handleNextLevel}
                  className="mt-4 bg-gradient-to-r from-purple-500 to-purple-600"
                >
                  {isCorrect 
                    ? (currentLevel < GAME_LEVELS.length - 1 ? 'Next Level' : 'Complete Game')
                    : 'Try Another Question'
                  }
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
      
      {/* Luna Celebration Overlay */}
      {showLunaCelebration && (
        <LunaCelebration
          achievement="Great job! You got it right!"
          onClose={() => setShowLunaCelebration(false)}
        />
      )}
    </div>
  );
}