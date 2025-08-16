import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RotateCcw, Trophy, Clock, Target } from "lucide-react";

interface MemoryPair {
  term: string;
  definition: string;
}

interface Card {
  id: number;
  content: string;
  type: 'term' | 'definition';
  pairId: number;
  isFlipped: boolean;
  isMatched: boolean;
}

interface MemoryMatchProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

// Placeholder pairs - TODO: AI-generated content here
const PLACEHOLDER_PAIRS: MemoryPair[] = [
  { term: "Photosynthesis", definition: "Plants make food from sunlight" },
  { term: "Gravity", definition: "Force that pulls objects toward Earth" },
  { term: "Democracy", definition: "Government by the people" },
  { term: "Ecosystem", definition: "Community of living and non-living things" },
  { term: "Fraction", definition: "Part of a whole number" },
  { term: "Volcano", definition: "Mountain that erupts lava" },
  { term: "Vertebrate", definition: "Animal with a backbone" },
  { term: "Precipitation", definition: "Rain, snow, sleet, or hail" }
];

export function MemoryMatch({ onGameEnd, onBack }: MemoryMatchProps) {
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'finished'>('waiting');
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [gameTime, setGameTime] = useState(0);

  // Create shuffled cards from pairs
  const createCards = (): Card[] => {
    const selectedPairs = PLACEHOLDER_PAIRS.slice(0, 8); // Use 8 pairs for 4x4 grid
    const allCards: Card[] = [];
    
    selectedPairs.forEach((pair, index) => {
      allCards.push({
        id: index * 2,
        content: pair.term,
        type: 'term',
        pairId: index,
        isFlipped: false,
        isMatched: false
      });
      allCards.push({
        id: index * 2 + 1,
        content: pair.definition,
        type: 'definition',
        pairId: index,
        isFlipped: false,
        isMatched: false
      });
    });
    
    // Shuffle cards
    return allCards.sort(() => Math.random() - 0.5);
  };

  // Start game
  const startGame = () => {
    const newCards = createCards();
    setCards(newCards);
    setGameState('playing');
    setFlippedCards([]);
    setMatchedPairs([]);
    setMoves(0);
    setStartTime(Date.now());
    setGameTime(0);
  };

  // Timer effect
  useEffect(() => {
    if (gameState === 'playing') {
      const timer = setInterval(() => {
        setGameTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState, startTime]);

  // Handle card flip
  const handleCardFlip = (cardId: number) => {
    if (flippedCards.length >= 2) return;
    if (flippedCards.includes(cardId)) return;
    if (cards.find(c => c.id === cardId)?.isMatched) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    // Update card state
    setCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, isFlipped: true } : card
    ));

    // Check for match when 2 cards are flipped
    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);
      
      const card1 = cards.find(c => c.id === newFlippedCards[0]);
      const card2 = cards.find(c => c.id === newFlippedCards[1]);
      
      if (card1 && card2 && card1.pairId === card2.pairId) {
        // Match found
        const newMatchedPairs = [...matchedPairs, card1.pairId];
        setMatchedPairs(newMatchedPairs);
        
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            card.pairId === card1.pairId ? { ...card, isMatched: true } : card
          ));
          setFlippedCards([]);
          
          // Check if game is complete
          if (newMatchedPairs.length === 8) { // 8 pairs total
            endGame();
          }
        }, 1000);
      } else {
        // No match - flip cards back
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            newFlippedCards.includes(card.id) ? { ...card, isFlipped: false } : card
          ));
          setFlippedCards([]);
        }, 1500);
      }
    }
  };

  // End game
  const endGame = () => {
    setGameState('finished');
    const finalTime = Math.floor((Date.now() - startTime) / 1000);
    
    // Calculate score based on time and moves
    const timeBonus = Math.max(0, 300 - finalTime); // Bonus for finishing under 5 minutes
    const moveBonus = Math.max(0, 50 - moves); // Bonus for fewer moves
    const score = timeBonus + moveBonus + 100; // Base score + bonuses
    const xpEarned = Math.floor(score * 1.2);
    
    onGameEnd(score, xpEarned);
  };

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Waiting screen
  if (gameState === 'waiting') {
    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">Memory Match</h1>
              <p className="text-secondary-contrast">Match terms with their definitions!</p>
            </div>

            {/* Rules */}
            <div className="mobile-card mb-8">
              <h3 className="font-semibold text-primary-contrast mb-4">How to Play:</h3>
              <div className="text-left space-y-2 text-secondary-contrast">
                <div>• Flip two cards at a time</div>
                <div>• Match terms with correct definitions</div>
                <div>• Complete all pairs to win</div>
                <div>• Fewer moves = higher score</div>
              </div>
            </div>

            {/* Start button */}
            <Button
              onClick={startGame}
              className="mobile-button-large w-full bg-purple-500 hover:bg-purple-600 text-white"
              data-testid="button-start-memory-match"
            >
              Start Game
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
    const finalTime = Math.floor((Date.now() - startTime) / 1000);
    const timeBonus = Math.max(0, 300 - finalTime);
    const moveBonus = Math.max(0, 50 - moves);
    const score = timeBonus + moveBonus + 100;
    const xpEarned = Math.floor(score * 1.2);

    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">Well Done!</h1>
              <p className="text-secondary-contrast">You matched all the pairs!</p>
            </div>

            {/* Results */}
            <div className="mobile-card mb-8">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-purple-500 mb-2" data-testid="text-final-score">
                    {score}
                  </div>
                  <div className="text-secondary-contrast">Final Score</div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-xl font-bold text-blue-500" data-testid="text-time-taken">
                      {formatTime(finalTime)}
                    </div>
                    <div className="text-xs text-secondary-contrast">Time</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-green-500" data-testid="text-moves-taken">
                      {moves}
                    </div>
                    <div className="text-xs text-secondary-contrast">Moves</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-yellow-500" data-testid="text-xp-earned">
                      +{xpEarned}
                    </div>
                    <div className="text-xs text-secondary-contrast">XP</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <Button
                onClick={startGame}
                className="mobile-button w-full bg-purple-500 hover:bg-purple-600 text-white"
                data-testid="button-play-again"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Play Again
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
              <div className="text-center">
                <div className="text-lg font-bold text-blue-500" data-testid="text-game-time">
                  {formatTime(gameTime)}
                </div>
                <div className="text-xs text-secondary-contrast">Time</div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-bold text-green-500" data-testid="text-moves-count">
                  {moves}
                </div>
                <div className="text-xs text-secondary-contrast">Moves</div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-bold text-purple-500" data-testid="text-pairs-matched">
                  {matchedPairs.length}/8
                </div>
                <div className="text-xs text-secondary-contrast">Pairs</div>
              </div>
            </div>
          </div>

          {/* Game grid - 4x4 cards */}
          <div className="grid grid-cols-4 gap-2 mb-6">
            {cards.map((card) => (
              <div
                key={card.id}
                onClick={() => handleCardFlip(card.id)}
                className={`
                  aspect-square rounded-lg border-2 cursor-pointer transition-all duration-300 flex items-center justify-center p-2
                  ${card.isFlipped || card.isMatched 
                    ? card.type === 'term' 
                      ? 'bg-blue-100 border-blue-300 dark:bg-blue-900 dark:border-blue-700' 
                      : 'bg-green-100 border-green-300 dark:bg-green-900 dark:border-green-700'
                    : 'bg-gray-100 border-gray-300 dark:bg-gray-800 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }
                  ${card.isMatched ? 'opacity-75' : ''}
                `}
                data-testid={`card-${card.id}`}
              >
                <div className="text-center">
                  {card.isFlipped || card.isMatched ? (
                    <>
                      <div className={`text-xs font-semibold mb-1 ${
                        card.type === 'term' ? 'text-blue-600 dark:text-blue-400' : 'text-green-600 dark:text-green-400'
                      }`}>
                        {card.type === 'term' ? 'TERM' : 'DEF'}
                      </div>
                      <div className="text-xs leading-tight text-primary-contrast">
                        {card.content}
                      </div>
                    </>
                  ) : (
                    <div className="text-2xl">❓</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* TODO: Add card flip animations using React Native Animated */}
          {/* TODO: Add visual feedback for matches/mismatches */}
          {/* TODO: Add difficulty levels (3x3, 5x5 grids) */}
        </div>
      </div>
    </div>
  );
}