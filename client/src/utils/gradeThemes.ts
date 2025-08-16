// Grade-based theme and aesthetic system

export interface GradeTheme {
  id: string;
  name: string;
  minGrade: number;
  maxGrade: number;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  aesthetics: {
    fontStyle: 'playful' | 'modern' | 'academic' | 'professional';
    cardStyle: 'rounded-xl' | 'rounded-lg' | 'rounded-md' | 'rounded';
    animations: 'bouncy' | 'smooth' | 'subtle' | 'minimal';
    iconStyle: 'cute' | 'colorful' | 'modern' | 'minimal';
  };
  gameElements: {
    celebrationStyle: 'confetti' | 'sparkles' | 'simple' | 'subtle';
    soundEffects: 'cartoon' | 'modern' | 'minimal' | 'none';
    encouragementTone: 'very-encouraging' | 'encouraging' | 'supportive' | 'professional';
  };
}

export const gradeThemes: GradeTheme[] = [
  // Kindergarten - 2nd Grade (Ages 5-8)
  {
    id: 'elementary-cute',
    name: 'Little Learners',
    minGrade: 0,
    maxGrade: 2,
    colors: {
      primary: 'from-pink-400 to-purple-400',
      secondary: 'from-yellow-300 to-orange-400',
      accent: 'from-green-300 to-blue-300',
      background: 'bg-gradient-to-br from-pink-50 to-purple-50',
      text: 'text-purple-800'
    },
    aesthetics: {
      fontStyle: 'playful',
      cardStyle: 'rounded-xl',
      animations: 'bouncy',
      iconStyle: 'cute'
    },
    gameElements: {
      celebrationStyle: 'confetti',
      soundEffects: 'cartoon',
      encouragementTone: 'very-encouraging'
    }
  },

  // 3rd - 5th Grade (Ages 8-11)
  {
    id: 'elementary-adventure',
    name: 'Adventure Seekers',
    minGrade: 3,
    maxGrade: 5,
    colors: {
      primary: 'from-blue-500 to-purple-500',
      secondary: 'from-green-400 to-teal-400',
      accent: 'from-orange-400 to-red-400',
      background: 'bg-gradient-to-br from-blue-50 to-purple-50',
      text: 'text-blue-800'
    },
    aesthetics: {
      fontStyle: 'modern',
      cardStyle: 'rounded-lg',
      animations: 'smooth',
      iconStyle: 'colorful'
    },
    gameElements: {
      celebrationStyle: 'sparkles',
      soundEffects: 'modern',
      encouragementTone: 'encouraging'
    }
  },

  // 6th - 8th Grade (Ages 11-14)
  {
    id: 'middle-explorer',
    name: 'Knowledge Explorers',
    minGrade: 6,
    maxGrade: 8,
    colors: {
      primary: 'from-indigo-500 to-blue-600',
      secondary: 'from-purple-500 to-pink-500',
      accent: 'from-teal-400 to-cyan-400',
      background: 'bg-gradient-to-br from-indigo-50 to-blue-50',
      text: 'text-indigo-800'
    },
    aesthetics: {
      fontStyle: 'modern',
      cardStyle: 'rounded-md',
      animations: 'subtle',
      iconStyle: 'modern'
    },
    gameElements: {
      celebrationStyle: 'simple',
      soundEffects: 'modern',
      encouragementTone: 'supportive'
    }
  },

  // 9th - 12th Grade (Ages 14-18)
  {
    id: 'high-achiever',
    name: 'Academic Achievers',
    minGrade: 9,
    maxGrade: 12,
    colors: {
      primary: 'from-gray-700 to-blue-700',
      secondary: 'from-purple-600 to-indigo-600',
      accent: 'from-emerald-500 to-teal-500',
      background: 'bg-gradient-to-br from-gray-50 to-blue-50',
      text: 'text-gray-800'
    },
    aesthetics: {
      fontStyle: 'academic',
      cardStyle: 'rounded',
      animations: 'minimal',
      iconStyle: 'minimal'
    },
    gameElements: {
      celebrationStyle: 'subtle',
      soundEffects: 'minimal',
      encouragementTone: 'professional'
    }
  }
];

export function getThemeForGrade(grade: number): GradeTheme {
  const gradeNum = typeof grade === 'string' ? parseInt(grade) : grade;
  return gradeThemes.find(theme => 
    gradeNum >= theme.minGrade && gradeNum <= theme.maxGrade
  ) || gradeThemes[1]; // Default to elementary-adventure
}

export function getEncouragementMessage(grade: number, context: 'success' | 'retry' | 'progress'): string {
  const theme = getThemeForGrade(grade);
  const tone = theme.gameElements.encouragementTone;
  
  const messages = {
    'very-encouraging': {
      success: [
        "Wow! You're amazing! 🌟",
        "Super job, little star! ✨",
        "You're the best! Keep going! 🎉",
        "Fantastic work, champion! 🏆"
      ],
      retry: [
        "That's okay! Try again, you've got this! 💪",
        "No worries! Let's try once more! 🌈",
        "Almost there! You're so close! 🎯",
        "Keep trying, superstar! 🌟"
      ],
      progress: [
        "Look how much you've learned! 📚",
        "You're growing so smart! 🧠",
        "Keep up the awesome work! 🚀",
        "You're making great progress! 📈"
      ]
    },
    'encouraging': {
      success: [
        "Excellent work! 🎯",
        "Great job! Keep it up! ⭐",
        "You nailed it! 🎉",
        "Awesome progress! 🚀"
      ],
      retry: [
        "Good effort! Let's try again! 💪",
        "You're learning! Keep going! 📚",
        "Almost there! One more try! 🎯",
        "Learning takes practice! 🌟"
      ],
      progress: [
        "You're making great strides! 📈",
        "Keep up the momentum! ⚡",
        "Your skills are improving! 📊",
        "Steady progress! 🎯"
      ]
    },
    'supportive': {
      success: [
        "Well done! 👏",
        "Nice work! 📚",
        "Good job! 🎯",
        "You got it! ⭐"
      ],
      retry: [
        "Give it another try! 🔄",
        "You're on the right track! 📍",
        "Keep working at it! 💪",
        "Practice makes progress! 📈"
      ],
      progress: [
        "You're developing your skills! 📊",
        "Consistent effort pays off! 💪",
        "Your knowledge is expanding! 🧠",
        "Keep building on your success! 🏗️"
      ]
    },
    'professional': {
      success: [
        "Excellent performance! 📊",
        "Outstanding work! 🏆",
        "Well executed! ✅",
        "Strong achievement! 💼"
      ],
      retry: [
        "Review and try again! 📖",
        "Analyze and improve! 🔍",
        "Refine your approach! ⚙️",
        "Learn from this attempt! 📚"
      ],
      progress: [
        "Your competency is growing! 📈",
        "Skills development in progress! 🎯",
        "Knowledge acquisition on track! 📊",
        "Academic growth evident! 🎓"
      ]
    }
  };

  const toneMessages = messages[tone] || messages['encouraging'];
  const contextMessages = toneMessages[context];
  return contextMessages[Math.floor(Math.random() * contextMessages.length)];
}

export function getGameStyleForGrade(grade: number) {
  const theme = getThemeForGrade(grade);
  return {
    cardClassName: `${theme.aesthetics.cardStyle} transition-all duration-300`,
    buttonClassName: `${theme.aesthetics.cardStyle} font-${theme.aesthetics.fontStyle}`,
    primaryGradient: theme.colors.primary,
    celebrationEffect: theme.gameElements.celebrationStyle,
    animationStyle: theme.aesthetics.animations
  };
}