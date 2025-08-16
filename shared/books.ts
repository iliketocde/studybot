export interface Book {
  id: string;
  title: string;
  author: string;
  readingLevel: number; // 1-10 scale
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  genre: string;
  description: string;
  pages: number;
  estimatedReadingTime: number; // in minutes
  ageRange: string;
  themes: string[];
  xpReward: number;
  coinReward: number;
}

export const books: Book[] = [
  // Beginner Level (Reading Level 1-3)
  {
    id: "book-1",
    title: "The Cat in the Hat",
    author: "Dr. Seuss",
    readingLevel: 1,
    difficulty: "beginner",
    genre: "Children's Fiction",
    description: "A fun story about a cat who brings chaos and excitement to a rainy day.",
    pages: 61,
    estimatedReadingTime: 15,
    ageRange: "4-8",
    themes: ["Friendship", "Fun", "Responsibility"],
    xpReward: 50,
    coinReward: 10
  },
  {
    id: "book-2",
    title: "Green Eggs and Ham",
    author: "Dr. Seuss",
    readingLevel: 1,
    difficulty: "beginner",
    genre: "Children's Fiction",
    description: "Sam-I-Am tries to convince his friend to try green eggs and ham.",
    pages: 62,
    estimatedReadingTime: 15,
    ageRange: "4-8",
    themes: ["Trying new things", "Friendship", "Persistence"],
    xpReward: 50,
    coinReward: 10
  },
  {
    id: "book-3",
    title: "Brown Bear, Brown Bear, What Do You See?",
    author: "Bill Martin Jr.",
    readingLevel: 1,
    difficulty: "beginner",
    genre: "Children's Picture Book",
    description: "A repetitive story that teaches colors and animals.",
    pages: 32,
    estimatedReadingTime: 10,
    ageRange: "3-7",
    themes: ["Animals", "Colors", "Pattern recognition"],
    xpReward: 40,
    coinReward: 8
  },
  {
    id: "book-4",
    title: "Frog and Toad Are Friends",
    author: "Arnold Lobel",
    readingLevel: 2,
    difficulty: "beginner",
    genre: "Children's Fiction",
    description: "Five stories about the friendship between Frog and Toad.",
    pages: 64,
    estimatedReadingTime: 20,
    ageRange: "5-9",
    themes: ["Friendship", "Kindness", "Adventure"],
    xpReward: 60,
    coinReward: 12
  },
  {
    id: "book-5",
    title: "Go, Dog. Go!",
    author: "P.D. Eastman",
    readingLevel: 2,
    difficulty: "beginner",
    genre: "Children's Fiction",
    description: "Dogs of all kinds driving cars and having adventures.",
    pages: 75,
    estimatedReadingTime: 20,
    ageRange: "5-9",
    themes: ["Transportation", "Dogs", "Adventure"],
    xpReward: 60,
    coinReward: 12
  },
  {
    id: "book-6",
    title: "Little Bear",
    author: "Else Holmelund Minarik",
    readingLevel: 2,
    difficulty: "beginner",
    genre: "Children's Fiction",
    description: "Four gentle stories about Little Bear and his mother.",
    pages: 63,
    estimatedReadingTime: 25,
    ageRange: "5-9",
    themes: ["Family", "Love", "Growing up"],
    xpReward: 65,
    coinReward: 13
  },
  {
    id: "book-7",
    title: "The Giving Tree",
    author: "Shel Silverstein",
    readingLevel: 3,
    difficulty: "beginner",
    genre: "Children's Fiction",
    description: "A tree's unconditional love for a boy throughout his life.",
    pages: 64,
    estimatedReadingTime: 20,
    ageRange: "6-10",
    themes: ["Love", "Sacrifice", "Growing up"],
    xpReward: 70,
    coinReward: 14
  },
  {
    id: "book-8",
    title: "Amelia Bedelia",
    author: "Peggy Parish",
    readingLevel: 3,
    difficulty: "beginner",
    genre: "Children's Humor",
    description: "A housekeeper who takes everything literally with hilarious results.",
    pages: 64,
    estimatedReadingTime: 25,
    ageRange: "6-10",
    themes: ["Humor", "Language", "Misunderstandings"],
    xpReward: 70,
    coinReward: 14
  },
  {
    id: "book-9",
    title: "The Very Hungry Caterpillar",
    author: "Eric Carle",
    readingLevel: 3,
    difficulty: "beginner",
    genre: "Children's Picture Book",
    description: "A caterpillar's journey from egg to beautiful butterfly.",
    pages: 26,
    estimatedReadingTime: 15,
    ageRange: "3-8",
    themes: ["Growth", "Nature", "Days of the week"],
    xpReward: 55,
    coinReward: 11
  },
  {
    id: "book-10",
    title: "Where the Wild Things Are",
    author: "Maurice Sendak",
    readingLevel: 3,
    difficulty: "beginner",
    genre: "Children's Fantasy",
    description: "Max's adventure to an island of wild creatures.",
    pages: 48,
    estimatedReadingTime: 20,
    ageRange: "4-10",
    themes: ["Imagination", "Adventure", "Family"],
    xpReward: 65,
    coinReward: 13
  },

  // Intermediate Level (Reading Level 4-6)
  {
    id: "book-11",
    title: "Charlotte's Web",
    author: "E.B. White",
    readingLevel: 4,
    difficulty: "intermediate",
    genre: "Children's Fiction",
    description: "The friendship between a pig named Wilbur and a spider named Charlotte.",
    pages: 184,
    estimatedReadingTime: 90,
    ageRange: "8-12",
    themes: ["Friendship", "Life and death", "Sacrifice"],
    xpReward: 150,
    coinReward: 30
  },
  {
    id: "book-12",
    title: "The Lion, the Witch and the Wardrobe",
    author: "C.S. Lewis",
    readingLevel: 4,
    difficulty: "intermediate",
    genre: "Fantasy",
    description: "Four children discover a magical world through a wardrobe.",
    pages: 206,
    estimatedReadingTime: 120,
    ageRange: "8-12",
    themes: ["Good vs. evil", "Courage", "Fantasy"],
    xpReward: 180,
    coinReward: 36
  },
  {
    id: "book-13",
    title: "James and the Giant Peach",
    author: "Roald Dahl",
    readingLevel: 4,
    difficulty: "intermediate",
    genre: "Children's Fantasy",
    description: "A boy's adventure inside a giant magical peach.",
    pages: 146,
    estimatedReadingTime: 75,
    ageRange: "8-12",
    themes: ["Adventure", "Friendship", "Magic"],
    xpReward: 140,
    coinReward: 28
  },
  {
    id: "book-14",
    title: "The Secret Garden",
    author: "Frances Hodgson Burnett",
    readingLevel: 5,
    difficulty: "intermediate",
    genre: "Children's Fiction",
    description: "A girl discovers a hidden garden that changes her life.",
    pages: 331,
    estimatedReadingTime: 180,
    ageRange: "9-13",
    themes: ["Growth", "Healing", "Nature"],
    xpReward: 220,
    coinReward: 44
  },
  {
    id: "book-15",
    title: "Bridge to Terabithia",
    author: "Katherine Paterson",
    readingLevel: 5,
    difficulty: "intermediate",
    genre: "Children's Fiction",
    description: "The friendship between Jess and Leslie and their imaginary kingdom.",
    pages: 163,
    estimatedReadingTime: 100,
    ageRange: "9-13",
    themes: ["Friendship", "Imagination", "Loss"],
    xpReward: 160,
    coinReward: 32
  },
  {
    id: "book-16",
    title: "The Phantom Tollbooth",
    author: "Norton Juster",
    readingLevel: 5,
    difficulty: "intermediate",
    genre: "Children's Fantasy",
    description: "Milo's journey through the Lands Beyond in his toy car.",
    pages: 256,
    estimatedReadingTime: 140,
    ageRange: "9-13",
    themes: ["Learning", "Adventure", "Wordplay"],
    xpReward: 200,
    coinReward: 40
  },
  {
    id: "book-17",
    title: "Island of the Blue Dolphins",
    author: "Scott O'Dell",
    readingLevel: 5,
    difficulty: "intermediate",
    genre: "Adventure",
    description: "A girl survives alone on an island for 18 years.",
    pages: 184,
    estimatedReadingTime: 110,
    ageRange: "9-13",
    themes: ["Survival", "Courage", "Independence"],
    xpReward: 170,
    coinReward: 34
  },
  {
    id: "book-18",
    title: "The Giver",
    author: "Lois Lowry",
    readingLevel: 6,
    difficulty: "intermediate",
    genre: "Dystopian Fiction",
    description: "Jonas discovers the truth about his seemingly perfect society.",
    pages: 225,
    estimatedReadingTime: 120,
    ageRange: "10-14",
    themes: ["Freedom", "Memory", "Society"],
    xpReward: 190,
    coinReward: 38
  },
  {
    id: "book-19",
    title: "Holes",
    author: "Louis Sachar",
    readingLevel: 6,
    difficulty: "intermediate",
    genre: "Adventure",
    description: "Stanley's experience at a juvenile detention camp digging holes.",
    pages: 233,
    estimatedReadingTime: 130,
    ageRange: "10-14",
    themes: ["Justice", "Friendship", "Perseverance"],
    xpReward: 200,
    coinReward: 40
  },
  {
    id: "book-20",
    title: "Hatchet",
    author: "Gary Paulsen",
    readingLevel: 6,
    difficulty: "intermediate",
    genre: "Adventure",
    description: "A boy survives alone in the Canadian wilderness after a plane crash.",
    pages: 195,
    estimatedReadingTime: 110,
    ageRange: "10-14",
    themes: ["Survival", "Self-reliance", "Nature"],
    xpReward: 180,
    coinReward: 36
  },

  // Advanced Level (Reading Level 7-10)
  {
    id: "book-21",
    title: "Harry Potter and the Sorcerer's Stone",
    author: "J.K. Rowling",
    readingLevel: 7,
    difficulty: "advanced",
    genre: "Fantasy",
    description: "A boy discovers he's a wizard and begins his magical education.",
    pages: 309,
    estimatedReadingTime: 180,
    ageRange: "11-15",
    themes: ["Magic", "Friendship", "Good vs. evil"],
    xpReward: 250,
    coinReward: 50
  },
  {
    id: "book-22",
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    readingLevel: 7,
    difficulty: "advanced",
    genre: "Fantasy",
    description: "Bilbo Baggins' unexpected journey to help reclaim a treasure.",
    pages: 366,
    estimatedReadingTime: 220,
    ageRange: "11-15",
    themes: ["Adventure", "Courage", "Growth"],
    xpReward: 280,
    coinReward: 56
  },
  {
    id: "book-23",
    title: "The Outsiders",
    author: "S.E. Hinton",
    readingLevel: 7,
    difficulty: "advanced",
    genre: "Young Adult Fiction",
    description: "The story of Ponyboy Curtis and the conflict between social classes.",
    pages: 192,
    estimatedReadingTime: 120,
    ageRange: "12-16",
    themes: ["Social class", "Brotherhood", "Coming of age"],
    xpReward: 220,
    coinReward: 44
  },
  {
    id: "book-24",
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    readingLevel: 8,
    difficulty: "advanced",
    genre: "Classic Fiction",
    description: "Scout Finch's coming of age in Depression-era Alabama.",
    pages: 376,
    estimatedReadingTime: 240,
    ageRange: "13-17",
    themes: ["Justice", "Prejudice", "Moral courage"],
    xpReward: 320,
    coinReward: 64
  },
  {
    id: "book-25",
    title: "The Chronicles of Narnia: Prince Caspian",
    author: "C.S. Lewis",
    readingLevel: 8,
    difficulty: "advanced",
    genre: "Fantasy",
    description: "The Pevensie children return to Narnia to help Prince Caspian.",
    pages: 223,
    estimatedReadingTime: 140,
    ageRange: "12-16",
    themes: ["Leadership", "Faith", "Restoration"],
    xpReward: 240,
    coinReward: 48
  },
  {
    id: "book-26",
    title: "The Hunger Games",
    author: "Suzanne Collins",
    readingLevel: 8,
    difficulty: "advanced",
    genre: "Dystopian Fiction",
    description: "Katniss volunteers for the deadly Hunger Games to save her sister.",
    pages: 374,
    estimatedReadingTime: 220,
    ageRange: "13-17",
    themes: ["Survival", "Rebellion", "Sacrifice"],
    xpReward: 300,
    coinReward: 60
  },
  {
    id: "book-27",
    title: "1984",
    author: "George Orwell",
    readingLevel: 9,
    difficulty: "advanced",
    genre: "Dystopian Fiction",
    description: "Winston Smith's struggle against totalitarian control in Oceania.",
    pages: 328,
    estimatedReadingTime: 200,
    ageRange: "14-18",
    themes: ["Totalitarianism", "Truth", "Freedom"],
    xpReward: 350,
    coinReward: 70
  },
  {
    id: "book-28",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    readingLevel: 9,
    difficulty: "advanced",
    genre: "Classic Fiction",
    description: "Nick Carraway's observations of the wealthy elite in 1920s America.",
    pages: 180,
    estimatedReadingTime: 120,
    ageRange: "14-18",
    themes: ["American Dream", "Wealth", "Love"],
    xpReward: 280,
    coinReward: 56
  },
  {
    id: "book-29",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    readingLevel: 10,
    difficulty: "advanced",
    genre: "Classic Romance",
    description: "Elizabeth Bennet's complex relationship with Mr. Darcy.",
    pages: 432,
    estimatedReadingTime: 280,
    ageRange: "15-18",
    themes: ["Love", "Social class", "Personal growth"],
    xpReward: 400,
    coinReward: 80
  },
  {
    id: "book-30",
    title: "Lord of the Flies",
    author: "William Golding",
    readingLevel: 10,
    difficulty: "advanced",
    genre: "Classic Fiction",
    description: "British boys stranded on an island descend into savagery.",
    pages: 224,
    estimatedReadingTime: 150,
    ageRange: "15-18",
    themes: ["Human nature", "Civilization", "Leadership"],
    xpReward: 350,
    coinReward: 70
  }
];

// Helper function to get books by reading level
export function getBooksByLevel(readingLevel: number): Book[] {
  return books.filter(book => book.readingLevel === readingLevel);
}

// Helper function to get books by difficulty
export function getBooksByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): Book[] {
  return books.filter(book => book.difficulty === difficulty);
}

// Helper function to get recommended books for user
export function getRecommendedBooks(userLevel: number, maxBooks: number = 5): Book[] {
  const recommendedBooks = books.filter(book => 
    book.readingLevel >= userLevel && book.readingLevel <= userLevel + 1
  );
  return recommendedBooks.slice(0, maxBooks);
}