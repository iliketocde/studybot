import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { User, Sparkles, Star, Crown, Rocket } from "lucide-react";

interface Avatar {
  id: string;
  emoji: string;
  name: string;
  description: string;
  minGrade: number;
  maxGrade: number;
  personality: string;
  theme: 'cute' | 'adventure' | 'scientific' | 'mature';
}

interface AvatarSelectorProps {
  currentAvatar?: string;
  userGrade: number;
  onAvatarSelect: (avatarId: string) => void;
  trigger?: React.ReactNode;
}

export function AvatarSelector({ currentAvatar, userGrade, onAvatarSelect, trigger }: AvatarSelectorProps) {
  const [selectedAvatar, setSelectedAvatar] = useState(currentAvatar || 'default');
  const [isOpen, setIsOpen] = useState(false);

  // Age-appropriate avatar collection
  const avatars: Avatar[] = [
    // Kindergarten - 2nd Grade (Ages 5-8)
    {
      id: 'bunny',
      emoji: '🐰',
      name: 'Bouncy Bunny',
      description: 'Loves carrots and counting!',
      minGrade: 0,
      maxGrade: 2,
      personality: 'Cheerful and encouraging',
      theme: 'cute'
    },
    {
      id: 'bear',
      emoji: '🐻',
      name: 'Friendly Bear',
      description: 'Gives the best learning hugs!',
      minGrade: 0,
      maxGrade: 2,
      personality: 'Warm and supportive',
      theme: 'cute'
    },
    {
      id: 'cat',
      emoji: '🐱',
      name: 'Curious Cat',
      description: 'Purrs when you get answers right!',
      minGrade: 0,
      maxGrade: 2,
      personality: 'Playful and curious',
      theme: 'cute'
    },
    {
      id: 'frog',
      emoji: '🐸',
      name: 'Hoppy Frog',
      description: 'Hops with joy at every success!',
      minGrade: 0,
      maxGrade: 2,
      personality: 'Energetic and fun',
      theme: 'cute'
    },

    // 3rd - 5th Grade (Ages 8-11)
    {
      id: 'dragon',
      emoji: '🐲',
      name: 'Learning Dragon',
      description: 'Breathes knowledge instead of fire!',
      minGrade: 3,
      maxGrade: 5,
      personality: 'Wise and adventurous',
      theme: 'adventure'
    },
    {
      id: 'unicorn',
      emoji: '🦄',
      name: 'Magic Unicorn',
      description: 'Makes learning magical!',
      minGrade: 3,
      maxGrade: 5,
      personality: 'Inspiring and magical',
      theme: 'adventure'
    },
    {
      id: 'robot',
      emoji: '🤖',
      name: 'Study Bot',
      description: 'Computes the best learning paths!',
      minGrade: 3,
      maxGrade: 5,
      personality: 'Logical and helpful',
      theme: 'scientific'
    },
    {
      id: 'wizard',
      emoji: '🧙‍♂️',
      name: 'Knowledge Wizard',
      description: 'Casts spells of understanding!',
      minGrade: 3,
      maxGrade: 5,
      personality: 'Mysterious and wise',
      theme: 'adventure'
    },

    // 6th - 8th Grade (Ages 11-14)
    {
      id: 'scientist',
      emoji: '🧑‍🔬',
      name: 'Lab Scientist',
      description: 'Experiments with knowledge!',
      minGrade: 6,
      maxGrade: 8,
      personality: 'Analytical and curious',
      theme: 'scientific'
    },
    {
      id: 'astronaut',
      emoji: '🧑‍🚀',
      name: 'Space Explorer',
      description: 'Reaches for the stars in learning!',
      minGrade: 6,
      maxGrade: 8,
      personality: 'Ambitious and brave',
      theme: 'scientific'
    },
    {
      id: 'ninja',
      emoji: '🥷',
      name: 'Knowledge Ninja',
      description: 'Masters skills with stealth precision!',
      minGrade: 6,
      maxGrade: 8,
      personality: 'Focused and determined',
      theme: 'adventure'
    },
    {
      id: 'detective',
      emoji: '🕵️',
      name: 'Mystery Solver',
      description: 'Investigates every learning challenge!',
      minGrade: 6,
      maxGrade: 8,
      personality: 'Observant and methodical',
      theme: 'adventure'
    },

    // 9th - 12th Grade (Ages 14-18)
    {
      id: 'scholar',
      emoji: '🎓',
      name: 'Academic Scholar',
      description: 'Pursuing excellence in education',
      minGrade: 9,
      maxGrade: 12,
      personality: 'Intellectual and driven',
      theme: 'mature'
    },
    {
      id: 'innovator',
      emoji: '💡',
      name: 'Future Innovator',
      description: 'Creating tomorrow\'s solutions',
      minGrade: 9,
      maxGrade: 12,
      personality: 'Creative and forward-thinking',
      theme: 'mature'
    },
    {
      id: 'leader',
      emoji: '👑',
      name: 'Student Leader',
      description: 'Leading by academic example',
      minGrade: 9,
      maxGrade: 12,
      personality: 'Confident and inspiring',
      theme: 'mature'
    },
    {
      id: 'achiever',
      emoji: '🏆',
      name: 'Goal Achiever',
      description: 'Turning dreams into achievements',
      minGrade: 9,
      maxGrade: 12,
      personality: 'Motivated and successful',
      theme: 'mature'
    }
  ];

  // Filter avatars based on user's grade
  const availableAvatars = avatars.filter(avatar => 
    userGrade >= avatar.minGrade && userGrade <= avatar.maxGrade
  );

  const handleAvatarSelect = (avatarId: string) => {
    setSelectedAvatar(avatarId);
    onAvatarSelect(avatarId);
    setIsOpen(false);
  };

  const getThemeColors = (theme: string) => {
    switch (theme) {
      case 'cute':
        return 'from-pink-400 to-purple-400';
      case 'adventure':
        return 'from-blue-400 to-green-400';
      case 'scientific':
        return 'from-gray-400 to-blue-400';
      case 'mature':
        return 'from-purple-500 to-blue-600';
      default:
        return 'from-gray-400 to-gray-600';
    }
  };

  const currentAvatarData = avatars.find(a => a.id === selectedAvatar);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="flex items-center space-x-2">
            <span className="text-lg">
              {currentAvatarData?.emoji || '👤'}
            </span>
            <span>Change Avatar</span>
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <span>Choose Your Learning Avatar</span>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
          {availableAvatars.map((avatar) => (
            <motion.div
              key={avatar.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Card
                className={`cursor-pointer transition-all duration-300 ${
                  selectedAvatar === avatar.id
                    ? 'ring-2 ring-purple-500 shadow-lg'
                    : 'hover:shadow-md'
                }`}
                onClick={() => handleAvatarSelect(avatar.id)}
              >
                <CardContent className="p-4 text-center">
                  <div className={`w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br ${getThemeColors(avatar.theme)} flex items-center justify-center text-2xl`}>
                    {avatar.emoji}
                  </div>
                  
                  <h3 className="font-semibold text-sm mb-1">{avatar.name}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                    {avatar.description}
                  </p>
                  
                  <Badge variant="secondary" className="text-xs">
                    {avatar.personality}
                  </Badge>
                  
                  {selectedAvatar === avatar.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mt-2"
                    >
                      <Badge variant="default" className="bg-purple-600">
                        <Star className="w-3 h-3 mr-1" />
                        Selected
                      </Badge>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <h4 className="font-medium mb-2 flex items-center">
            <User className="w-4 h-4 mr-2" />
            Your Avatar Companion
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Your avatar will appear throughout your learning journey, celebrating your successes and 
            providing encouragement. Choose one that motivates you to learn!
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Helper function to get avatar emoji by ID
export function getAvatarEmoji(avatarId: string): string {
  const avatarMap: Record<string, string> = {
    bunny: '🐰',
    bear: '🐻',
    cat: '🐱',
    frog: '🐸',
    dragon: '🐲',
    unicorn: '🦄',
    robot: '🤖',
    wizard: '🧙‍♂️',
    scientist: '🧑‍🔬',
    astronaut: '🧑‍🚀',
    ninja: '🥷',
    detective: '🕵️',
    scholar: '🎓',
    innovator: '💡',
    leader: '👑',
    achiever: '🏆',
    default: '👤'
  };
  return avatarMap[avatarId] || avatarMap.default;
}