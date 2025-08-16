import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Shield, Zap, Heart, Trophy } from "lucide-react";

interface Question {
  id: number;
  question: string;
  answer: string;
  subject: string;
}

interface Enemy {
  id: number;
  position: number;
  health: number;
  maxHealth: number;
  question: Question;
}

interface TowerDefenseProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

export function TowerDefense({ onGameEnd, onBack }: TowerDefenseProps) {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [currentEnemy, setCurrentEnemy] = useState<Enemy | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [nextEnemyId, setNextEnemyId] = useState(1);
  
  const gameLoopRef = useRef<NodeJS.Timeout>();

  // Educational questions for tower defense
  const questions: Question[] = [
    { id: 1, question: "7 × 8 = ?", answer: "56", subject: "Math" },
    { id: 2, question: "What is the capital of Italy?", answer: "Rome", subject: "Geography" },
    { id: 3, question: "H₂O is the formula for?", answer: "Water", subject: "Science" },
    { id: 4, question: "15 ÷ 3 = ?", answer: "5", subject: "Math" },
    { id: 5, question: "Who painted the Mona Lisa?", answer: "Leonardo da Vinci", subject: "Art" },
    { id: 6, question: "What gas do plants release?", answer: "Oxygen", subject: "Science" },
    { id: 7, question: "Which continent is Egypt in?", answer: "Africa", subject: "Geography" },
    { id: 8, question: "9² = ?", answer: "81", subject: "Math" },
    { id: 9, question: "What is the largest planet?", answer: "Jupiter", subject: "Science" },
    { id: 10, question: "How many sides does a hexagon have?", answer: "6", subject: "Math" },
  ];

  useEffect(() => {
    if (gameStarted && !gameEnded && lives > 0) {
      gameLoopRef.current = setInterval(() => {
        updateEnemyPositions();
        spawnNewEnemy();
      }, 2000);
      
      return () => {
        if (gameLoopRef.current) {
          clearInterval(gameLoopRef.current);
        }
      };
    }
  }, [gameStarted, gameEnded, lives, wave]);

  useEffect(() => {
    if (lives <= 0 && gameStarted) {
      handleGameEnd();
    }
  }, [lives, gameStarted]);

  useEffect(() => {
    if (enemies.length > 0 && !currentEnemy) {
      setCurrentEnemy(enemies[0]);
    }
  }, [enemies, currentEnemy]);

  const spawnNewEnemy = () => {
    if (enemies.length < 3) {
      const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
      const newEnemy: Enemy = {
        id: nextEnemyId,
        position: 0,
        health: wave + 1,
        maxHealth: wave + 1,
        question: randomQuestion
      };
      
      setEnemies(prev => [...prev, newEnemy]);
      setNextEnemyId(prev => prev + 1);
    }
  };

  const updateEnemyPositions = () => {
    setEnemies(prev => {
      const updated = prev.map(enemy => ({
        ...enemy,
        position: enemy.position + 1
      }));
      
      // Check if any enemies reached the end
      const enemiesAtEnd = updated.filter(enemy => enemy.position >= 10);
      if (enemiesAtEnd.length > 0) {
        setLives(prevLives => Math.max(0, prevLives - enemiesAtEnd.length));
        return updated.filter(enemy => enemy.position < 10);
      }
      
      return updated;
    });
  };

  const handleAnswer = () => {
    if (!currentEnemy || !userAnswer.trim()) return;

    const isCorrect = userAnswer.toLowerCase().trim() === 
                     currentEnemy.question.answer.toLowerCase().trim();

    if (isCorrect) {
      // Damage the enemy
      const updatedHealth = currentEnemy.health - 1;
      
      if (updatedHealth <= 0) {
        // Enemy defeated
        setScore(prev => prev + (wave * 10));
        setEnemies(prev => prev.filter(enemy => enemy.id !== currentEnemy.id));
        setCurrentEnemy(null);
        
        // Check if wave is complete
        if (enemies.length <= 1) {
          setWave(prev => prev + 1);
        }
      } else {
        // Update enemy health
        setEnemies(prev => prev.map(enemy => 
          enemy.id === currentEnemy.id 
            ? { ...enemy, health: updatedHealth }
            : enemy
        ));
        setCurrentEnemy(prev => prev ? { ...prev, health: updatedHealth } : null);
      }
    } else {
      // Wrong answer - enemy advances faster
      setEnemies(prev => prev.map(enemy => 
        enemy.id === currentEnemy.id 
          ? { ...enemy, position: enemy.position + 1 }
          : enemy
      ));
    }

    setUserAnswer("");
  };

  const handleGameEnd = () => {
    setGameEnded(true);
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }
    
    const finalScore = score;
    const xpEarned = Math.round(finalScore * 1.3);
    onGameEnd(finalScore, xpEarned);
  };

  const startGame = () => {
    setGameStarted(true);
    setLives(3);
    setScore(0);
    setWave(1);
    setEnemies([]);
    setCurrentEnemy(null);
    setUserAnswer("");
    setNextEnemyId(1);
    setGameEnded(false);
  };

  if (!gameStarted) {
    return (
      <div className="mobile-container bg-gradient-to-br from-red-500 to-orange-600">
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="absolute top-4 left-4 text-white hover:bg-white hover:bg-opacity-20"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Tower Defense</h1>
            <p className="text-lg opacity-90">Defend your base by answering questions correctly!</p>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm">
            <h3 className="font-semibold mb-4 text-center">How to Play</h3>
            <ul className="space-y-2 text-sm">
              <li>• Answer questions to damage enemies</li>
              <li>• Correct answers deal 1 damage</li>
              <li>• Wrong answers make enemies advance</li>
              <li>• Don't let enemies reach your base!</li>
              <li>• Survive as many waves as possible</li>
            </ul>
          </div>

          <Button
            onClick={startGame}
            size="lg"
            className="bg-white text-red-600 hover:bg-gray-100 font-bold px-8 py-3"
            data-testid="button-start-game"
          >
            Start Defense
          </Button>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const finalScore = score;
    const xpEarned = Math.round(finalScore * 1.3);
    
    return (
      <div className="mobile-container bg-gradient-to-br from-gray-600 to-gray-800">
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Defense Complete!</h1>
            <p className="text-lg opacity-90">You defended for {wave} waves!</p>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm text-center">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-bold text-yellow-300">{finalScore}</div>
                <div className="text-sm opacity-80">Points</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-300">{xpEarned}</div>
                <div className="text-sm opacity-80">XP</div>
              </div>
              <div>
                <div className="text-xl font-bold">{wave}</div>
                <div className="text-sm opacity-80">Waves</div>
              </div>
              <div>
                <div className="text-xl font-bold">{Math.floor(score / (wave * 10))}</div>
                <div className="text-sm opacity-80">Enemies</div>
              </div>
            </div>
          </div>

          <div className="space-y-3 w-full max-w-sm">
            <Button
              onClick={startGame}
              className="w-full bg-white text-red-600 hover:bg-gray-100 font-bold"
              data-testid="button-play-again"
            >
              Play Again
            </Button>
            <Button
              onClick={onBack}
              variant="outline"
              className="w-full border-white text-white hover:bg-white hover:text-red-600"
              data-testid="button-back-to-games"
            >
              Back to Games
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container bg-gradient-to-br from-red-500 to-orange-600">
      <div className="flex flex-col h-full text-white p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-white hover:bg-white hover:bg-opacity-20"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <Heart className="w-4 h-4 text-red-300" />
              <span className="font-bold" data-testid="text-lives">{lives}</span>
            </div>
            <div className="text-center">
              <div className="font-bold" data-testid="text-score">{score}</div>
              <div className="opacity-80">Score</div>
            </div>
            <div className="text-center">
              <div className="font-bold" data-testid="text-wave">{wave}</div>
              <div className="opacity-80">Wave</div>
            </div>
          </div>
        </div>

        {/* Defense Path */}
        <div className="mb-6">
          <div className="bg-white bg-opacity-10 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm">Enemy Path</span>
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex space-x-1">
              {Array.from({ length: 10 }, (_, i) => {
                const enemyAtPosition = enemies.find(enemy => Math.floor(enemy.position) === i);
                return (
                  <div
                    key={i}
                    className={`w-6 h-6 rounded border-2 ${
                      enemyAtPosition 
                        ? 'bg-red-400 border-red-500' 
                        : 'bg-white bg-opacity-20 border-white border-opacity-30'
                    } flex items-center justify-center text-xs font-bold`}
                  >
                    {enemyAtPosition && '🔴'}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Current Question */}
        {currentEnemy && (
          <div className="flex-1 flex flex-col justify-center">
            <Card className="bg-white bg-opacity-10 border-none mb-6">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center mb-4">
                  <div className="flex space-x-2">
                    {Array.from({ length: currentEnemy.maxHealth }, (_, i) => (
                      <div
                        key={i}
                        className={`w-3 h-3 rounded-full ${
                          i < currentEnemy.health ? 'bg-red-400' : 'bg-white bg-opacity-30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-xs opacity-80 mb-2">{currentEnemy.question.subject}</div>
                <h2 className="text-xl font-bold text-white mb-4" data-testid="text-question">
                  {currentEnemy.question.question}
                </h2>
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnswer()}
                  placeholder="Type your answer..."
                  className="w-full p-3 rounded-lg bg-white text-black font-medium text-center"
                  data-testid="input-answer"
                  autoFocus
                />
              </CardContent>
            </Card>

            <Button
              onClick={handleAnswer}
              disabled={!userAnswer.trim()}
              className="bg-white text-red-600 hover:bg-gray-100 font-bold py-3"
              data-testid="button-submit-answer"
            >
              <Zap className="w-5 h-5 mr-2" />
              Fire!
            </Button>
          </div>
        )}

        {/* Enemies Status */}
        <div className="mt-4">
          <div className="text-xs opacity-80 mb-2">Incoming Enemies: {enemies.length}</div>
          <div className="flex space-x-2">
            {enemies.map((enemy) => (
              <div
                key={enemy.id}
                className={`text-xs p-2 rounded bg-white bg-opacity-10 ${
                  enemy.id === currentEnemy?.id ? 'ring-2 ring-white' : ''
                }`}
              >
                <div className="font-bold">{enemy.question.subject}</div>
                <div className="flex space-x-1 mt-1">
                  {Array.from({ length: enemy.maxHealth }, (_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i < enemy.health ? 'bg-red-400' : 'bg-white bg-opacity-30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}