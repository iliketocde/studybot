import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Brain, Star, Trophy, AlertTriangle, Zap, Timer, Target, Award } from "lucide-react";
import { getAvatarEmoji } from "@/components/AvatarSelector";
import { getThemeForGrade, getEncouragementMessage, getGameStyleForGrade } from "@/utils/gradeThemes";
import type { User } from "@shared/schema";

interface MemoryCard {
  id: number;
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
  emoji: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  points: number;
}

interface MemoryMatchProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

export function MemoryMatch({ onGameEnd, onBack }: MemoryMatchProps) {
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  
  // Get user data for avatar and grade-based theming
  const { data: userData } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });
  
  const user = userData?.user as User;
  const userGrade = user ? parseInt(user.grade) || 3 : 3;
  const gameStyle = getGameStyleForGrade(userGrade);
  const theme = getThemeForGrade(userGrade);

  // Advanced educational pairs for memory matching
  const cardPairs = [
    { content: "E = mc²", match: "Mass-Energy Equivalence", emoji: "⚡" },
    { content: "C₆H₁₂O₆", match: "Glucose", emoji: "🍯" },
    { content: "Photosynthesis", match: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", emoji: "🌱" },
    { content: "Mitochondria", match: "Cellular Powerhouse", emoji: "⚡" },
    { content: "DNA Replication", match: "Semiconservative Process", emoji: "🧬" },
    { content: "Pythagoras", match: "a² + b² = c²", emoji: "📐" },
    { content: "Quantum Mechanics", match: "Wave-Particle Duality", emoji: "⚛️" },
    { content: "Photon", match: "Light Particle", emoji: "💡" },
    { content: "Entropy", match: "Measure of Disorder", emoji: "🌪️" },
    { content: "Evolution", match: "Natural Selection", emoji: "🦎" },
    { content: "Gravity", match: "Spacetime Curvature", emoji: "🌌" },
    { content: "Neuron", match: "Brain Cell", emoji: "🧠" },
  ];

  useEffect(() => {
    if (gameStarted && !gameEnded) {
      const timer = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameStarted, gameEnded]);

  useEffect(() => {
    if (matches === cardPairs.length && gameStarted) {
      handleGameEnd();
    }
  }, [matches, gameStarted]);

  useEffect(() => {
    if (flippedCards.length === 2) {
      const [first, second] = flippedCards;
      const firstCard = cards.find(card => card.id === first);
      const secondCard = cards.find(card => card.id === second);
      
      if (firstCard && secondCard) {
        // Check if cards match
        const isMatch = 
          (firstCard.content === secondCard.content) ||
          cardPairs.some(pair => 
            (pair.content === firstCard.content && pair.match === secondCard.content) ||
            (pair.match === firstCard.content && pair.content === secondCard.content)
          );

        setTimeout(() => {
          if (isMatch) {
            setCards(prev => prev.map(card => 
              card.id === first || card.id === second 
                ? { ...card, isMatched: true, isFlipped: true }
                : card
            ));
            setMatches(prev => prev + 1);
          } else {
            setCards(prev => prev.map(card => 
              card.id === first || card.id === second 
                ? { ...card, isFlipped: false }
                : card
            ));
          }
          setFlippedCards([]);
          setMoves(prev => prev + 1);
        }, 1000);
      }
    }
  }, [flippedCards, cards]);

  const initializeGame = () => {
    const gameCards: MemoryCard[] = [];
    let cardId = 0;

    // Select random pairs with varying difficulty levels
    const selectedPairs = [...cardPairs].sort(() => Math.random() - 0.5).slice(0, 6);

    // Create pairs of cards with advanced properties
    selectedPairs.forEach((pair, index) => {
      const difficulty = index < 2 ? 'easy' : index < 4 ? 'medium' : 'hard';
      const basePoints = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 30;
      const category = getCategoryForPair(pair);
      
      gameCards.push({
        id: cardId++,
        content: pair.content,
        isFlipped: false,
        isMatched: false,
        emoji: pair.emoji,
        difficulty,
        category,
        points: basePoints
      });
      gameCards.push({
        id: cardId++,
        content: pair.match,
        isFlipped: false,
        isMatched: false,
        emoji: pair.emoji,
        difficulty,
        category,
        points: basePoints
      });
    });

    // Advanced shuffle algorithm for better randomization
    const shuffledCards = fisherYatesShuffle([...gameCards]);
    setCards(shuffledCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setTimeElapsed(0);
    setGameStarted(true);
    setGameEnded(false);
  };

  // Advanced Fisher-Yates shuffle algorithm
  const fisherYatesShuffle = (array: MemoryCard[]) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const getCategoryForPair = (pair: any) => {
    if (pair.content.includes('E = mc²') || pair.content.includes('Quantum')) return 'Physics';
    if (pair.content.includes('DNA') || pair.content.includes('Mitochondria')) return 'Biology';
    if (pair.content.includes('C₆H₁₂O₆') || pair.content.includes('Photosynthesis')) return 'Chemistry';
    if (pair.content.includes('Pythagoras') || pair.content.includes('²')) return 'Mathematics';
    if (pair.content.includes('Neuron') || pair.content.includes('Brain')) return 'Neuroscience';
    return 'General Science';
  };

  const handleCardClick = (cardId: number) => {
    if (flippedCards.length === 2 || gameEnded) return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    setCards(prev => prev.map(c => 
      c.id === cardId ? { ...c, isFlipped: true } : c
    ));
    setFlippedCards(prev => [...prev, cardId]);
  };

  const handleGameEnd = () => {
    setGameEnded(true);
    
    // Advanced scoring algorithm considering difficulty and performance
    const baseScore = 1000;
    const difficultyBonus = cards.reduce((total, card) => {
      if (!card.isMatched) return total;
      return total + (card.difficulty === 'hard' ? 50 : card.difficulty === 'medium' ? 25 : 10);
    }, 0);
    
    // Performance multipliers
    const efficiencyBonus = moves <= 12 ? 200 : moves <= 18 ? 100 : 0;
    const speedBonus = timeElapsed <= 60 ? 150 : timeElapsed <= 120 ? 75 : 0;
    const perfectMatchBonus = matches === 6 ? 300 : 0;
    
    // Penalties
    const movesPenalty = Math.max(0, (moves - 12) * 8);
    const timePenalty = Math.max(0, (timeElapsed - 60) * 3);
    
    const finalScore = Math.max(100, baseScore + difficultyBonus + efficiencyBonus + speedBonus + perfectMatchBonus - movesPenalty - timePenalty);
    const xpEarned = Math.round(finalScore * 1.5);
    
    onGameEnd(finalScore, xpEarned);
  };

  if (!gameStarted) {
    return (
      <div className="mobile-container bg-gradient-to-br from-purple-500 to-pink-600">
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
              <Brain className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Memory Match</h1>
            <p className="text-lg opacity-90">Match pairs of educational content!</p>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm">
            <h3 className="font-semibold mb-4 text-center">How to Play</h3>
            <ul className="space-y-2 text-sm">
              <li>• Flip cards to find matching pairs</li>
              <li>• Match math problems with answers</li>
              <li>• Match countries with capitals</li>
              <li>• Match science terms with definitions</li>
              <li>• Complete all pairs to win!</li>
            </ul>
          </div>

          <Button
            onClick={initializeGame}
            size="lg"
            className="bg-white text-purple-600 hover:bg-gray-100 font-bold px-8 py-3"
            data-testid="button-start-game"
          >
            Start Game
          </Button>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const baseScore = 1000;
    const movesPenalty = moves * 5;
    const timePenalty = timeElapsed * 2;
    const finalScore = Math.max(100, baseScore - movesPenalty - timePenalty);
    const xpEarned = Math.round(finalScore * 1.2);
    const maxPossibleScore = 1000;
    const scorePercentage = (finalScore / maxPossibleScore) * 100;
    const needsRetry = scorePercentage < 50;
    
    return (
      <div className={`mobile-container ${needsRetry ? 'bg-gradient-to-br from-orange-600 to-red-700' : 'bg-gradient-to-br from-green-500 to-blue-600'}`}>
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <div className="text-center mb-8">
            {/* Avatar Display */}
            {user && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="text-6xl mb-4"
              >
                {getAvatarEmoji(user.avatarCharacter || "default")}
              </motion.div>
            )}
            
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              {needsRetry ? <AlertTriangle className="w-10 h-10" /> : <Trophy className="w-10 h-10" />}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {needsRetry 
                ? getEncouragementMessage(userGrade, 'retry')
                : getEncouragementMessage(userGrade, 'success')
              }
            </h1>
            <p className="text-lg opacity-90">
              {needsRetry 
                ? `You scored ${Math.round(scorePercentage)}%. You need 50% or higher to pass!` 
                : 'You matched all the pairs!'}
            </p>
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
                <div className="text-xl font-bold">{moves}</div>
                <div className="text-sm opacity-80">Moves</div>
              </div>
              <div>
                <div className="text-xl font-bold">{Math.floor(timeElapsed / 60)}:{(timeElapsed % 60).toString().padStart(2, '0')}</div>
                <div className="text-sm opacity-80">Time</div>
              </div>
            </div>
          </div>

          <div className="space-y-3 w-full max-w-sm">
            {needsRetry ? (
              <>
                <Button
                  onClick={initializeGame}
                  className={`w-full bg-orange-500 text-white hover:bg-orange-600 font-bold ${gameStyle.buttonClassName}`}
                  data-testid="button-retry-required"
                >
                  {theme.gameElements.encouragementTone === 'very-encouraging' ? "Let's Try Again! 🌟" : "Try Again - Practice More!"}
                </Button>
                <div className="p-3 bg-white bg-opacity-10 rounded-lg text-center">
                  <p className="text-sm">
                    You need to score at least 50% to pass. Try to be faster and use fewer moves!
                  </p>
                </div>
              </>
            ) : (
              <>
                <Button
                  onClick={initializeGame}
                  className={`w-full bg-white text-purple-600 hover:bg-gray-100 font-bold ${gameStyle.buttonClassName}`}
                  data-testid="button-play-again"
                >
                  {theme.gameElements.encouragementTone === 'very-encouraging' ? "Play Again! 🎮" : "Play Again"}
                </Button>
                <Button
                  onClick={onBack}
                  variant="outline"
                  className={`w-full border-white text-white hover:bg-white hover:text-purple-600 ${gameStyle.buttonClassName}`}
                  data-testid="button-back-to-games"
                >
                  Back to Games
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`mobile-container bg-gradient-to-br ${gameStyle.primaryGradient}`}>
      <div className="flex flex-col h-full text-white p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            onClick={onBack}
            className={`text-white hover:bg-white hover:bg-opacity-20 ${gameStyle.buttonClassName}`}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          {/* Avatar companion */}
          {user && (
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatType: "reverse"
              }}
              className="text-2xl"
            >
              {getAvatarEmoji(user.avatarCharacter || "default")}
            </motion.div>
          )}
          
          <div className="flex items-center space-x-4 text-sm">
            <div className="text-center">
              <div className="font-bold" data-testid="text-moves">{moves}</div>
              <div className="opacity-80">Moves</div>
            </div>
            <div className="text-center">
              <div className="font-bold" data-testid="text-time">{formatTime(timeElapsed)}</div>
              <div className="opacity-80">Time</div>
            </div>
            <div className="text-center">
              <div className="font-bold" data-testid="text-matches">{matches}/{cardPairs.length}</div>
              <div className="opacity-80">Pairs</div>
            </div>
          </div>
        </div>

        {/* Game Board */}
        <div className="flex-1 flex items-center justify-center">
          <div className="grid grid-cols-4 gap-3 max-w-sm w-full">
            <AnimatePresence>
              {cards.map((card, index) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, scale: 0.8, rotateY: -180 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  transition={{ 
                    delay: index * 0.1,
                    duration: 0.6,
                    type: "spring",
                    stiffness: 100
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Card
                    className={`aspect-square cursor-pointer transition-all duration-500 transform relative overflow-hidden ${
                      card.isFlipped || card.isMatched
                        ? 'bg-gradient-to-br from-white to-gray-100 text-purple-600 shadow-lg'
                        : 'bg-gradient-to-br from-purple-400/30 to-pink-500/30 hover:from-purple-400/50 hover:to-pink-500/50 text-white backdrop-blur-sm'
                    } ${card.isMatched ? 'ring-4 ring-yellow-400 ring-opacity-80 shadow-xl' : ''}`}
                    onClick={() => handleCardClick(card.id)}
                    data-testid={`card-${card.id}`}
                  >
                    <CardContent className="flex flex-col items-center justify-center h-full p-2 relative">
                      {/* Difficulty indicator */}
                      {(card.isFlipped || card.isMatched) && (
                        <Badge 
                          variant={card.difficulty === 'hard' ? 'destructive' : card.difficulty === 'medium' ? 'default' : 'secondary'}
                          className="absolute top-1 right-1 text-xs scale-75"
                        >
                          {card.difficulty}
                        </Badge>
                      )}
                      
                      {/* Category indicator */}
                      {(card.isFlipped || card.isMatched) && (
                        <div className="absolute bottom-1 left-1 text-xs opacity-60 font-medium">
                          {card.category}
                        </div>
                      )}

                      <motion.div
                        animate={card.isFlipped || card.isMatched ? { rotateY: 0 } : { rotateY: 180 }}
                        transition={{ duration: 0.6, type: "spring" }}
                        className="w-full h-full flex flex-col items-center justify-center"
                      >
                        {card.isFlipped || card.isMatched ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="flex flex-col items-center text-center"
                          >
                            <motion.div 
                              className="text-xl mb-1"
                              animate={card.isMatched ? { 
                                scale: [1, 1.2, 1],
                                rotate: [0, 10, -10, 0]
                              } : {}}
                              transition={{ duration: 0.5 }}
                            >
                              {card.emoji}
                            </motion.div>
                            <motion.div 
                              className="text-xs font-semibold text-center leading-tight"
                              style={{ fontSize: card.content.length > 20 ? '0.65rem' : '0.75rem' }}
                            >
                              {card.content}
                            </motion.div>
                            
                            {/* Points indicator */}
                            <motion.div 
                              className="absolute top-1 left-1 text-xs bg-purple-600 text-white rounded-full px-1 flex items-center"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 0.4 }}
                            >
                              <Zap className="w-2 h-2 mr-0.5" />
                              {card.points}
                            </motion.div>
                          </motion.div>
                        ) : (
                          <motion.div 
                            className="text-3xl"
                            animate={{ 
                              scale: [1, 1.1, 1],
                              rotate: [0, 5, -5, 0]
                            }}
                            transition={{ 
                              duration: 2,
                              repeat: Infinity,
                              repeatType: "reverse"
                            }}
                          >
                            <Brain className="w-8 h-8" />
                          </motion.div>
                        )}
                      </motion.div>

                      {/* Particle effect for matched cards */}
                      {card.isMatched && (
                        <motion.div
                          className="absolute inset-0 pointer-events-none"
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 0 }}
                          transition={{ duration: 2 }}
                        >
                          {[...Array(6)].map((_, i) => (
                            <motion.div
                              key={i}
                              className="absolute w-1 h-1 bg-yellow-400 rounded-full"
                              initial={{ 
                                x: "50%", 
                                y: "50%",
                                scale: 0
                              }}
                              animate={{ 
                                x: `${50 + (Math.random() - 0.5) * 200}%`,
                                y: `${50 + (Math.random() - 0.5) * 200}%`,
                                scale: [0, 1, 0]
                              }}
                              transition={{ 
                                duration: 1.5,
                                delay: i * 0.1
                              }}
                            />
                          ))}
                        </motion.div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}