import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Brain, Star, Trophy, AlertTriangle } from "lucide-react";

interface MemoryCard {
  id: number;
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
  emoji: string;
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

  // Educational pairs for memory matching
  const cardPairs = [
    { content: "2 + 2", match: "4", emoji: "🔢" },
    { content: "10 ÷ 2", match: "5", emoji: "➗" },
    { content: "H₂O", match: "Water", emoji: "💧" },
    { content: "O₂", match: "Oxygen", emoji: "🫁" },
    { content: "Paris", match: "France", emoji: "🇫🇷" },
    { content: "Tokyo", match: "Japan", emoji: "🇯🇵" },
    { content: "Cat", match: "Feline", emoji: "🐱" },
    { content: "Dog", match: "Canine", emoji: "🐕" },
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

    // Create pairs of cards
    cardPairs.forEach(pair => {
      gameCards.push({
        id: cardId++,
        content: pair.content,
        isFlipped: false,
        isMatched: false,
        emoji: pair.emoji
      });
      gameCards.push({
        id: cardId++,
        content: pair.match,
        isFlipped: false,
        isMatched: false,
        emoji: pair.emoji
      });
    });

    // Shuffle cards
    const shuffledCards = [...gameCards].sort(() => Math.random() - 0.5);
    setCards(shuffledCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setTimeElapsed(0);
    setGameStarted(true);
    setGameEnded(false);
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
    
    // Calculate score based on moves and time
    const baseScore = 1000;
    const movesPenalty = moves * 5;
    const timePenalty = timeElapsed * 2;
    const finalScore = Math.max(100, baseScore - movesPenalty - timePenalty);
    const xpEarned = Math.round(finalScore * 1.2);
    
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
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              {needsRetry ? <AlertTriangle className="w-10 h-10" /> : <Trophy className="w-10 h-10" />}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {needsRetry ? 'Need More Practice!' : 'Excellent Memory!'}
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
                  className="w-full bg-orange-500 text-white hover:bg-orange-600 font-bold"
                  data-testid="button-retry-required"
                >
                  Try Again - Practice More!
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
                  className="w-full bg-white text-purple-600 hover:bg-gray-100 font-bold"
                  data-testid="button-play-again"
                >
                  Play Again
                </Button>
                <Button
                  onClick={onBack}
                  variant="outline"
                  className="w-full border-white text-white hover:bg-white hover:text-purple-600"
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
    <div className="mobile-container bg-gradient-to-br from-purple-500 to-pink-600">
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
            {cards.map((card) => (
              <Card
                key={card.id}
                className={`aspect-square cursor-pointer transition-all duration-300 transform ${
                  card.isFlipped || card.isMatched
                    ? 'bg-white text-purple-600 scale-105'
                    : 'bg-white bg-opacity-20 hover:bg-opacity-30 text-white'
                } ${card.isMatched ? 'ring-2 ring-yellow-400' : ''}`}
                onClick={() => handleCardClick(card.id)}
                data-testid={`card-${card.id}`}
              >
                <CardContent className="flex flex-col items-center justify-center h-full p-2">
                  {card.isFlipped || card.isMatched ? (
                    <>
                      <div className="text-lg mb-1">{card.emoji}</div>
                      <div className="text-xs font-medium text-center leading-tight">
                        {card.content}
                      </div>
                    </>
                  ) : (
                    <div className="text-2xl">
                      <Star className="w-6 h-6" />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}