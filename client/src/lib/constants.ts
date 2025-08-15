export const SUBJECTS = [
  {
    name: "Mathematics",
    icon: "fa-calculator",
    color: "blue" as const,
    topics: ["Algebra", "Geometry", "Statistics", "Calculus"]
  },
  {
    name: "Science", 
    icon: "fa-flask",
    color: "green" as const,
    topics: ["Biology", "Chemistry", "Physics", "Earth Science"]
  },
  {
    name: "English",
    icon: "fa-book", 
    color: "purple" as const,
    topics: ["Reading", "Writing", "Grammar", "Literature"]
  },
  {
    name: "History",
    icon: "fa-landmark",
    color: "orange" as const, 
    topics: ["World History", "American History", "Geography", "Civics"]
  }
] as const;

export const GRADES = [
  "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"
] as const;

export const BADGES = [
  {
    name: "First Steps",
    description: "Complete your first lesson",
    icon: "fa-baby",
    color: "blue",
    requirement: { type: "lessons_completed", value: 1 }
  },
  {
    name: "Streak Keeper",
    description: "Study for 7 days in a row",
    icon: "fa-fire",
    color: "orange",
    requirement: { type: "streak", value: 7 }
  },
  {
    name: "Game Master",
    description: "Win 25 learning games",
    icon: "fa-trophy",
    color: "gold",
    requirement: { type: "games_won", value: 25 }
  },
  {
    name: "Knowledge Seeker",
    description: "Earn 1000 XP",
    icon: "fa-star",
    color: "purple",
    requirement: { type: "xp_earned", value: 1000 }
  },
  {
    name: "Math Wizard",
    description: "Complete all Math topics",
    icon: "fa-calculator",
    color: "blue",
    requirement: { type: "subject_mastery", subject: "Mathematics" }
  },
  {
    name: "Science Explorer",
    description: "Complete all Science topics", 
    icon: "fa-flask",
    color: "green",
    requirement: { type: "subject_mastery", subject: "Science" }
  },
  {
    name: "Word Smith",
    description: "Complete all English topics",
    icon: "fa-pen-fancy", 
    color: "purple",
    requirement: { type: "subject_mastery", subject: "English" }
  },
  {
    name: "Time Traveler",
    description: "Complete all History topics",
    icon: "fa-hourglass-half",
    color: "orange", 
    requirement: { type: "subject_mastery", subject: "History" }
  }
] as const;

export const ACHIEVEMENT_LEVELS = {
  BRONZE: { threshold: 100, color: "#CD7F32", name: "Bronze" },
  SILVER: { threshold: 500, color: "#C0C0C0", name: "Silver" }, 
  GOLD: { threshold: 1000, color: "#FFD700", name: "Gold" },
  PLATINUM: { threshold: 2500, color: "#E5E4E2", name: "Platinum" },
  DIAMOND: { threshold: 5000, color: "#B9F2FF", name: "Diamond" }
} as const;

export const DAILY_CHALLENGES = [
  {
    title: "Quick Study",
    description: "Study for 15 minutes",
    xpReward: 50,
    type: "study_time",
    target: 15
  },
  {
    title: "Game Champion", 
    description: "Win 3 learning games",
    xpReward: 100,
    type: "games_won", 
    target: 3
  },
  {
    title: "AI Helper",
    description: "Ask the AI tutor 5 questions",
    xpReward: 75,
    type: "ai_questions",
    target: 5
  },
  {
    title: "Knowledge Explorer",
    description: "Complete 2 new topics", 
    xpReward: 125,
    type: "topics_completed",
    target: 2
  }
] as const;
