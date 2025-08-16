import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  Star, 
  Heart, 
  Lightbulb, 
  BookOpen, 
  Trophy,
  Zap,
  Target,
  ChevronRight,
  X
} from "lucide-react";

interface LunaMascotProps {
  mood?: 'happy' | 'encouraging' | 'excited' | 'thinking' | 'celebrating';
  message?: string;
  showDialog?: boolean;
  onClose?: () => void;
  size?: 'small' | 'medium' | 'large';
  position?: 'center' | 'bottom-right' | 'inline';
  interactive?: boolean;
  context?: 'welcome' | 'lesson' | 'game' | 'achievement' | 'help';
}

const LUNA_MESSAGES = {
  welcome: [
    "Hi there! I'm Luna, your AI study buddy! Ready to learn something amazing?",
    "Welcome to StudyQuest! I'm here to help you on your learning journey!",
    "Let's explore new knowledge together! What would you like to study today?"
  ],
  lesson: [
    "Great job working through this lesson! You're doing fantastic!",
    "I love seeing how curious you are! Keep asking great questions!",
    "Remember, every expert was once a beginner. You're making great progress!"
  ],
  game: [
    "Wow, you're really good at this! Let's see what you can do next!",
    "Learning through games is so much fun! You're building real skills!",
    "I believe in you! Take your time and think it through!"
  ],
  achievement: [
    "Incredible work! You've earned this achievement through dedication!",
    "I'm so proud of how hard you've been working! Well done!",
    "You're becoming quite the scholar! Keep up the amazing work!"
  ],
  help: [
    "Don't worry, I'm here to help! What can I explain for you?",
    "Every question is a step toward understanding. What's on your mind?",
    "Learning is an adventure, and I'm your guide! How can I assist?"
  ]
};

const LUNA_EXPRESSIONS = {
  happy: {
    eyes: "^_^",
    mouth: "◡",
    color: "from-purple-400 to-blue-400",
    glow: "shadow-purple-300"
  },
  encouraging: {
    eyes: "◕_◕",
    mouth: "‿",
    color: "from-green-400 to-teal-400",
    glow: "shadow-green-300"
  },
  excited: {
    eyes: "★_★",
    mouth: "○",
    color: "from-yellow-400 to-orange-400",
    glow: "shadow-yellow-300"
  },
  thinking: {
    eyes: "◔_◔",
    mouth: "‾",
    color: "from-indigo-400 to-purple-400",
    glow: "shadow-indigo-300"
  },
  celebrating: {
    eyes: "✧_✧",
    mouth: "◡",
    color: "from-pink-400 to-purple-400",
    glow: "shadow-pink-300"
  }
};

export function LunaMascot({ 
  mood = 'happy',
  message,
  showDialog = false,
  onClose,
  size = 'medium',
  position = 'inline',
  interactive = false,
  context = 'welcome'
}: LunaMascotProps) {
  const [currentMessage, setCurrentMessage] = useState(message || '');
  const [isVisible, setIsVisible] = useState(showDialog);
  const [isAnimating, setIsAnimating] = useState(false);

  const expression = LUNA_EXPRESSIONS[mood];
  
  const sizeClasses = {
    small: 'w-12 h-12 text-xs',
    medium: 'w-20 h-20 text-sm',
    large: 'w-32 h-32 text-lg'
  };

  const positionClasses = {
    center: 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50',
    'bottom-right': 'fixed bottom-20 right-4 z-40',
    inline: 'relative'
  };

  useEffect(() => {
    if (!message && context) {
      const messages = LUNA_MESSAGES[context];
      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      setCurrentMessage(randomMessage);
    }
  }, [message, context]);

  useEffect(() => {
    if (showDialog) {
      setIsVisible(true);
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 600);
      return () => clearTimeout(timer);
    }
  }, [showDialog]);

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  const handleInteraction = () => {
    if (interactive) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  };

  const FloatingParticles = () => (
    <div className="absolute inset-0 pointer-events-none">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white rounded-full opacity-70"
          initial={{ 
            x: Math.random() * 40 - 20, 
            y: Math.random() * 40 - 20,
            scale: 0 
          }}
          animate={{ 
            x: Math.random() * 60 - 30,
            y: Math.random() * 60 - 30,
            scale: [0, 1, 0],
            rotate: 360
          }}
          transition={{ 
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            delay: i * 0.3
          }}
        />
      ))}
    </div>
  );

  const LunaAvatar = () => (
    <motion.div
      className={`relative ${sizeClasses[size]} ${position !== 'inline' ? positionClasses[position] : ''}`}
      animate={isAnimating ? { 
        scale: [1, 1.1, 1], 
        rotate: [0, 5, -5, 0] 
      } : {}}
      transition={{ duration: 0.6 }}
      onClick={handleInteraction}
      style={{ cursor: interactive ? 'pointer' : 'default' }}
    >
      {/* Luna's Body */}
      <div className={`relative w-full h-full rounded-full bg-gradient-to-br ${expression.color} ${expression.glow} shadow-lg`}>
        {/* Glow Effect */}
        <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${expression.color} opacity-30 blur-sm scale-110`}></div>
        
        {/* Luna's Face */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
          {/* Eyes */}
          <div className="text-lg font-bold mb-1" style={{ fontSize: size === 'large' ? '1.5rem' : size === 'medium' ? '1rem' : '0.75rem' }}>
            {expression.eyes}
          </div>
          
          {/* Mouth */}
          <div className="text-sm font-bold" style={{ fontSize: size === 'large' ? '1.25rem' : size === 'medium' ? '0.875rem' : '0.625rem' }}>
            {expression.mouth}
          </div>
        </div>

        {/* Floating particles for magical effect */}
        <FloatingParticles />

        {/* Crown/Sparkle accessory */}
        <motion.div 
          className="absolute -top-2 -right-2 text-yellow-400"
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        >
          <Sparkles className="w-4 h-4" />
        </motion.div>
      </div>
    </motion.div>
  );

  const DialogBox = () => (
    <AnimatePresence>
      {isVisible && currentMessage && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          className={`${position === 'bottom-right' ? 'fixed bottom-32 right-4 max-w-xs' : 'mt-4 max-w-md'} z-50`}
        >
          <Card className="border-2 border-purple-200 bg-white/95 backdrop-blur">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <LunaAvatar />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                      Luna AI
                    </Badge>
                    {onClose && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClose}
                        className="h-6 w-6 p-0"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                  <motion.p 
                    className="text-sm text-gray-700 leading-relaxed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    {currentMessage}
                  </motion.p>
                  {interactive && (
                    <div className="mt-3 flex space-x-2">
                      <Button size="sm" variant="outline" className="text-xs">
                        <Heart className="w-3 h-3 mr-1" />
                        Thanks!
                      </Button>
                      <Button size="sm" variant="outline" className="text-xs">
                        <Lightbulb className="w-3 h-3 mr-1" />
                        Help
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (showDialog || currentMessage) {
    return (
      <div>
        {position === 'inline' && <LunaAvatar />}
        <DialogBox />
      </div>
    );
  }

  return <LunaAvatar />;
}

// Convenient wrapper components
export function LunaWelcome({ onClose }: { onClose?: () => void }) {
  return (
    <LunaMascot
      mood="happy"
      context="welcome"
      showDialog={true}
      onClose={onClose}
      position="center"
      size="large"
      interactive={true}
    />
  );
}

export function LunaHelper({ message, onClose }: { message?: string; onClose?: () => void }) {
  return (
    <LunaMascot
      mood="encouraging"
      message={message}
      context="help"
      showDialog={true}
      onClose={onClose}
      position="bottom-right"
      size="medium"
      interactive={true}
    />
  );
}

export function LunaCelebration({ achievement, onClose }: { achievement?: string; onClose?: () => void }) {
  return (
    <LunaMascot
      mood="celebrating"
      message={achievement || "Amazing work! You're doing fantastic!"}
      context="achievement"
      showDialog={true}
      onClose={onClose}
      position="center"
      size="large"
      interactive={true}
    />
  );
}

export function LunaInline({ mood = 'happy', size = 'medium' }: { mood?: 'happy' | 'encouraging' | 'excited' | 'thinking' | 'celebrating'; size?: 'small' | 'medium' | 'large' }) {
  return (
    <LunaMascot
      mood={mood}
      position="inline"
      size={size}
      interactive={true}
    />
  );
}