import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Shield, Heart, RotateCcw, Trophy } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  answer: string;
}

interface Enemy {
  id: number;
  emoji: string;
  position: number; // 0-9 along the path
  isAlive: boolean;
}

interface Tower {
  id: number;
  position: number;
  emoji: string;
}

interface TowerDefenseProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

// Placeholder questions - TODO: AI-generated questions here
const PLACEHOLDER_QUESTIONS: Question[] = [
  { question: "What is 3 + 4?", options: ["6", "7", "8", "9"], answer: "7" },
  { question: "Which is larger: 0.5 or 0.3?", options: ["0.5", "0.3", "Same", "Cannot tell"], answer: "0.5" },
  { question: "What gas do we breathe in?", options: ["Carbon Dioxide", "Oxygen", "Nitrogen", "Hydrogen"], answer: "Oxygen" },
  { question: "How many legs does a spider have?", options: ["6", "8", "10", "12"], answer: "8" },
  { question: "What is 12 ÷ 3?", options: ["3", "4", "5", "6"], answer: "4" },
];

// Enemy emojis
const ENEMY_EMOJIS = ["🐍", "🕷️", "🦂", "🐛", "🦆"];

export function TowerDefense({ onGameEnd, onBack }: TowerDefenseProps) {
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'finished'>('waiting');
  const [health, setHealth] = useState(3);
  const [score, setScore] = useState(0);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [towers, setTowers] = useState<Tower[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [wave, setWave] = useState(1);
  const [enemiesDefeated, setEnemiesDefeated] = useState(0);

  // Start game
  const startGame = () => {
    setGameState('playing');
    setHealth(3);
    setScore(0);
    setEnemies([]);
    setTowers([]);
    setWave(1);
    setEnemiesDefeated(0);
    setSelectedAnswer(null);
    spawnEnemy();
    setCurrentQuestion(getRandomQuestion());
  };

  // Get random question
  const getRandomQuestion = (): Question => {
    return PLACEHOLDER_QUESTIONS[Math.floor(Math.random() * PLACEHOLDER_QUESTIONS.length)];
  };

  // Spawn enemy
  const spawnEnemy = () => {
    const newEnemy: Enemy = {
      id: Date.now(),
      emoji: ENEMY_EMOJIS[Math.floor(Math.random() * ENEMY_EMOJIS.length)],
      position: 0,
      isAlive: true
    };
    setEnemies(prev => [...prev, newEnemy]);
  };

  // Move enemies along path
  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      setEnemies(prev => prev.map(enemy => {
        if (!enemy.isAlive) return enemy;
        
        const newPosition = enemy.position + 1;
        
        // Enemy reached the end
        if (newPosition >= 10) {
          setHealth(current => {
            const newHealth = current - 1;
            if (newHealth <= 0) {
              endGame();
            }
            return newHealth;
          });
          return { ...enemy, isAlive: false };
        }
        
        return { ...enemy, position: newPosition };
      }));
    }, 2000); // Move every 2 seconds

    return () => clearInterval(interval);
  }, [gameState]);

  // Handle answer submission
  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer);
    
    if (answer === currentQuestion?.answer) {
      // Correct answer - place tower
      const availablePositions = Array.from({length: 10}, (_, i) => i).filter(
        pos => !towers.some(tower => tower.position === pos)
      );
      
      if (availablePositions.length > 0) {
        const randomPosition = availablePositions[Math.floor(Math.random() * availablePositions.length)];
        const newTower: Tower = {
          id: Date.now(),
          position: randomPosition,
          emoji: "🏰"
        };
        setTowers(prev => [...prev, newTower]);
        
        // Defeat enemies at this position
        setEnemies(prev => prev.map(enemy => 
          enemy.position === randomPosition && enemy.isAlive 
            ? { ...enemy, isAlive: false }
            : enemy
        ));
        
        setScore(prev => prev + 10);
        setEnemiesDefeated(prev => prev + 1);
      }
    } else {
      // Wrong answer - lose health
      setHealth(prev => {
        const newHealth = prev - 1;
        if (newHealth <= 0) {
          endGame();
        }
        return newHealth;
      });
    }
    
    // Reset for next question
    setTimeout(() => {
      setSelectedAnswer(null);
      setCurrentQuestion(getRandomQuestion());
      
      // Spawn new enemy occasionally
      if (Math.random() < 0.7) {
        spawnEnemy();
      }
    }, 1500);
  };

  // End game
  const endGame = () => {
    setGameState('finished');
    const xpEarned = Math.floor(score * 1.3);
    onGameEnd(score, xpEarned);
  };

  // Waiting screen
  if (gameState === 'waiting') {
    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">Tower Defense</h1>
              <p className="text-secondary-contrast">Defend your base by answering questions!</p>
            </div>

            {/* Rules */}
            <div className="mobile-card mb-8">
              <h3 className="font-semibold text-primary-contrast mb-4">How to Play:</h3>
              <div className="text-left space-y-2 text-secondary-contrast">
                <div>• Answer correctly to place towers 🏰</div>
                <div>• Towers defeat enemies at their position</div>
                <div>• Wrong answers cost you health ❤️</div>
                <div>• Don't let enemies reach the end!</div>
              </div>
            </div>

            {/* Start button */}
            <Button
              onClick={startGame}
              className="mobile-button-large w-full bg-orange-500 hover:bg-orange-600 text-white"
              data-testid="button-start-tower-defense"
            >
              Start Defense
            </Button>

            <Button
              onClick={onBack}
              variant="ghost"
              className="mt-4 text-secondary-contrast"
              data-testid="button-back-to-games"
            >
              Back to Games
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Game over screen
  if (gameState === 'finished') {
    const xpEarned = Math.floor(score * 1.3);
    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">
                {health <= 0 ? "Base Destroyed!" : "Victory!"}
              </h1>
              <p className="text-secondary-contrast">
                {health <= 0 ? "Better luck next time!" : "You defended successfully!"}
              </p>
            </div>

            {/* Results */}
            <div className="mobile-card mb-8">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-orange-500 mb-2" data-testid="text-final-score">
                    {score}
                  </div>
                  <div className="text-secondary-contrast">Final Score</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-red-500" data-testid="text-enemies-defeated">
                      {enemiesDefeated}
                    </div>
                    <div className="text-xs text-secondary-contrast">Enemies Defeated</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-500" data-testid="text-xp-earned">
                      +{xpEarned}
                    </div>
                    <div className="text-xs text-secondary-contrast">XP Earned</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <Button
                onClick={startGame}
                className="mobile-button w-full bg-orange-500 hover:bg-orange-600 text-white"
                data-testid="button-play-again"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Defend Again
              </Button>
              
              <Button
                onClick={onBack}
                variant="outline"
                className="mobile-button w-full"
                data-testid="button-back-to-games"
              >
                Back to Games
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Playing screen
  return (
    <div className="mobile-container">
      <div className="page-content">
        <div className="content-safe-wide">
          {/* Game header */}
          <div className="mobile-card mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Heart className="w-5 h-5 text-red-500" />
                <span className="text-lg font-bold text-red-500" data-testid="text-health">
                  {health}
                </span>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-bold text-orange-500" data-testid="text-current-score">
                  {score}
                </div>
                <div className="text-xs text-secondary-contrast">Score</div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-bold text-blue-500" data-testid="text-wave">
                  {wave}
                </div>
                <div className="text-xs text-secondary-contrast">Wave</div>
              </div>
            </div>
          </div>

          {/* Game path */}
          <div className="mobile-card mb-6">
            <h3 className="font-semibold text-primary-contrast mb-4 text-center">Defense Path</h3>
            <div className="grid grid-cols-5 gap-2 mb-4">
              {Array.from({ length: 10 }, (_, index) => (
                <div
                  key={index}
                  className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-2xl relative"
                  data-testid={`path-position-${index}`}
                >
                  {/* Path number */}
                  <span className="absolute top-1 left-1 text-xs text-gray-400">{index}</span>
                  
                  {/* Tower */}
                  {towers.find(tower => tower.position === index) && (
                    <span className="z-10">🏰</span>
                  )}
                  
                  {/* Enemy */}
                  {enemies.find(enemy => enemy.position === index && enemy.isAlive) && (
                    <span className="z-20">
                      {enemies.find(enemy => enemy.position === index && enemy.isAlive)?.emoji}
                    </span>
                  )}
                  
                  {/* Path indicator */}
                  {!towers.find(tower => tower.position === index) && 
                   !enemies.find(enemy => enemy.position === index && enemy.isAlive) && (
                    <span className="text-gray-300">⚬</span>
                  )}
                </div>
              ))}
            </div>
            <div className="text-center text-xs text-secondary-contrast">
              Start → → → → → End (Base)
            </div>
          </div>

          {/* Question */}
          {currentQuestion && (
            <div className="mobile-card mb-6">
              <h3 className="text-lg font-semibold text-primary-contrast mb-4 text-center" data-testid="text-question">
                {currentQuestion.question}
              </h3>
              
              {/* Answer options */}
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  let buttonClass = "mobile-button w-full text-left justify-start";
                  
                  if (selectedAnswer) {
                    if (option === currentQuestion.answer) {
                      buttonClass += " bg-green-500 text-white hover:bg-green-600";
                    } else if (option === selectedAnswer && option !== currentQuestion.answer) {
                      buttonClass += " bg-red-500 text-white hover:bg-red-600";
                    } else {
                      buttonClass += " opacity-50";
                    }
                  } else {
                    buttonClass += " bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border";
                  }
                  
                  return (
                    <Button
                      key={index}
                      onClick={() => handleAnswer(option)}
                      className={buttonClass}
                      disabled={!!selectedAnswer}
                      data-testid={`button-option-${index}`}
                    >
                      {option}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TODO: Add enemy movement animations */}
          {/* TODO: Add tower attack animations */}
          {/* TODO: Add different enemy types with different speeds */}
          {/* TODO: Add power-up questions for stronger towers */}
        </div>
      </div>
    </div>
  );
}