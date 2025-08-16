import { Star, Clock, Trophy } from "lucide-react";

interface GameCardProps {
  name: string;
  subject: string;
  icon: string;
  duration: number;
  xpReward: number;
  rating: number;
  players: number;
  onPlay?: () => void;
}

export function GameCard({ 
  name, 
  subject, 
  icon, 
  duration, 
  xpReward, 
  rating, 
  players, 
  onPlay 
}: GameCardProps) {
  const formatPlayers = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return count.toString();
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center">
            {icon.startsWith('fa') ? (
              <i className={`fas ${icon} text-blue-500`} />
            ) : (
              <span className="text-2xl">{icon}</span>
            )}
          </div>
          <div>
            <h3 className="font-semibold" data-testid={`game-name-${name.toLowerCase().replace(' ', '-')}`}>
              {name}
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">{subject}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center space-x-1 text-yellow-500 mb-1">
            <Star className="w-3 h-3 fill-current" />
            <span className="text-xs font-medium">{rating.toFixed(1)}</span>
          </div>
          <div className="text-xs text-gray-500">
            {formatPlayers(players)} players
          </div>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
          <span className="flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            {duration} min
          </span>
          <span className="flex items-center">
            <Trophy className="w-3 h-3 mr-1" />
            {xpReward} XP
          </span>
        </div>
        <button
          className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-primary/90"
          onClick={onPlay}
          data-testid={`play-game-${name.toLowerCase().replace(' ', '-')}`}
        >
          Play
        </button>
      </div>
    </div>
  );
}
