import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, ArrowLeft, ArrowRight, CheckCircle, Star } from "lucide-react";

interface BookPage {
  id: number;
  content: string;
  illustration?: string;
}

interface ReadingBook {
  id: string;
  title: string;
  grade: string;
  pages: BookPage[];
  questions: {
    text: string;
    options: string[];
    correct: number;
    explanation: string;
  }[];
  theme: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

const READING_BOOKS: ReadingBook[] = [
  {
    id: "luna-space-adventure-k",
    title: "Luna's Space Adventure",
    grade: "K",
    theme: "Space and Friendship",
    difficulty: "beginner",
    pages: [
      { id: 1, content: "Luna the little astronaut looked up at the sparkling stars. 'I want to visit them!' she said with a big smile.", illustration: "🚀✨" },
      { id: 2, content: "She put on her shiny space suit and climbed into her rocket ship. 'Ready for adventure!' Luna cheered.", illustration: "👩‍🚀🚀" },
      { id: 3, content: "WHOOSH! The rocket flew high into the dark sky, past fluffy white clouds and singing birds.", illustration: "🚀☁️🐦" },
      { id: 4, content: "Luna landed on the Moon and met a friendly Moon rabbit. 'Hello! Want to play?' asked the rabbit.", illustration: "🌙🐰" },
      { id: 5, content: "They played hide-and-seek behind moon rocks and shared cheese sandwiches. Luna made a new friend!", illustration: "🧀🤝" },
      { id: 6, content: "When it was time to go home, Luna waved goodbye. 'I'll visit again soon!' she promised.", illustration: "👋🌍" }
    ],
    questions: [
      {
        text: "Where did Luna want to visit?",
        options: ["The ocean", "The stars", "The park", "The store"],
        correct: 1,
        explanation: "Luna looked up at the sparkling stars and said she wanted to visit them!"
      },
      {
        text: "Who did Luna meet on the Moon?",
        options: ["A space cat", "A Moon rabbit", "An alien", "Another astronaut"],
        correct: 1,
        explanation: "Luna met a friendly Moon rabbit who wanted to play with her."
      },
      {
        text: "What did Luna and the rabbit share?",
        options: ["Cookies", "Cheese sandwiches", "Ice cream", "Pizza"],
        correct: 1,
        explanation: "They shared cheese sandwiches during their fun playdate on the Moon!"
      }
    ]
  },
  {
    id: "mystery-library-3rd",
    title: "The Mystery of the Talking Library",
    grade: "3rd",
    theme: "Reading and Problem Solving",
    difficulty: "intermediate",
    pages: [
      { id: 1, content: "Emma discovered something magical at her school library. Every night after everyone left, the books began to whisper!", illustration: "📚✨" },
      { id: 2, content: "She hid behind a bookshelf and listened carefully. The math books were arguing with the history books about which subject was more important.", illustration: "📖🗣️" },
      { id: 3, content: "The science books joined in, claiming they held the secrets of the universe. Meanwhile, the poetry books just hummed beautiful songs.", illustration: "🔬🎵" },
      { id: 4, content: "Emma stepped forward bravely. 'Why are you all arguing?' she asked. The books gasped - a human could hear them!", illustration: "😮📚" },
      { id: 5, content: "'We're trying to decide which books students should read first,' explained a wise old dictionary. 'But we can't agree!'", illustration: "📖👴" },
      { id: 6, content: "Emma smiled. 'Every book is special! Students need all of you to learn different things.' The books cheered and became friends.", illustration: "🎉📚" },
      { id: 7, content: "From that day on, Emma became the library's special helper, making sure every book felt important and loved.", illustration: "❤️📖" }
    ],
    questions: [
      {
        text: "What magical thing happened in the library?",
        options: ["Books flew around", "Books started talking", "Books changed colors", "Books grew bigger"],
        correct: 1,
        explanation: "Emma discovered that the books began to whisper and talk to each other at night!"
      },
      {
        text: "Why were the books arguing?",
        options: ["About their colors", "About which subject was most important", "About their size", "About their age"],
        correct: 1,
        explanation: "The books were arguing about which subject was more important for students to learn."
      },
      {
        text: "How did Emma solve the problem?",
        options: ["She told them to be quiet", "She explained that every book is special", "She picked a favorite", "She left the library"],
        correct: 1,
        explanation: "Emma wisely told the books that every book is special and students need all of them to learn different things."
      }
    ]
  },
  {
    id: "time-travelers-5th",
    title: "The Time Traveler's Homework",
    grade: "5th",
    theme: "History and Responsibility",
    difficulty: "advanced",
    pages: [
      { id: 1, content: "Marcus found an ancient pocket watch in his grandfather's attic. When he wound it up, suddenly the room began to spin and shimmer!", illustration: "⏰✨" },
      { id: 2, content: "He found himself in ancient Egypt, watching workers build the Great Pyramid. 'This would be perfect for my history report!' he thought excitedly.", illustration: "🏺🔺" },
      { id: 3, content: "Next, the watch took him to medieval England, where he witnessed knights training for battle and learned about their code of honor.", illustration: "⚔️🏰" },
      { id: 4, content: "In the American Revolutionary War, Marcus saw how ordinary people fought for their freedom, understanding the true cost of independence.", illustration: "🇺🇸⚔️" },
      { id: 5, content: "But when Marcus tried to take photos with his phone for his report, the watch began to malfunction and spark dangerously.", illustration: "📱⚡" },
      { id: 6, content: "An old voice whispered, 'True learning comes from understanding, not just collecting evidence. What have you learned?'", illustration: "👴💭" },
      { id: 7, content: "Marcus realized he had gained something more valuable than photos - real understanding of how people lived and struggled throughout history.", illustration: "🧠💡" },
      { id: 8, content: "When he returned to his own time, Marcus wrote the best report of his life, filled with genuine insight and empathy for the past.", illustration: "📝🌟" }
    ],
    questions: [
      {
        text: "What did Marcus find in his grandfather's attic?",
        options: ["An old book", "A magical mirror", "An ancient pocket watch", "A treasure map"],
        correct: 2,
        explanation: "Marcus found an ancient pocket watch that had the power to transport him through time."
      },
      {
        text: "What important lesson did Marcus learn?",
        options: ["How to use technology", "That understanding is more valuable than evidence", "How to take better photos", "That time travel is dangerous"],
        correct: 1,
        explanation: "Marcus learned that true learning comes from understanding, not just collecting evidence or photos."
      },
      {
        text: "How did Marcus's time travel experience help his report?",
        options: ["He got photos for proof", "He copied information", "He gained real understanding and empathy", "He met famous people"],
        correct: 2,
        explanation: "Marcus's firsthand experience gave him genuine insight and empathy for historical figures, making his report authentic and meaningful."
      }
    ]
  }
];

export function ReadingBooks({ grade, onComplete }: { grade: string; onComplete?: (score: number) => void }) {
  const [currentBook, setCurrentBook] = useState<ReadingBook | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [showQuestions, setShowQuestions] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Filter books by grade level
  const availableBooks = READING_BOOKS.filter(book => 
    book.grade === grade || 
    (grade === "K" && book.grade === "K") ||
    (grade === "1st" && (book.grade === "K" || book.grade === "1st")) ||
    (parseInt(grade) && parseInt(book.grade) <= parseInt(grade))
  );

  const handleStartReading = (book: ReadingBook) => {
    setCurrentBook(book);
    setCurrentPage(0);
    setShowQuestions(false);
    setSelectedAnswers(new Array(book.questions.length).fill(null));
    setScore(0);
    setIsCompleted(false);
  };

  const handleNextPage = () => {
    if (currentBook && currentPage < currentBook.pages.length - 1) {
      setCurrentPage(prev => prev + 1);
    } else if (currentBook) {
      setShowQuestions(true);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[questionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleSubmitAnswers = () => {
    if (!currentBook) return;
    
    let correctCount = 0;
    selectedAnswers.forEach((answer, index) => {
      if (answer === currentBook.questions[index].correct) {
        correctCount++;
      }
    });
    
    const finalScore = Math.round((correctCount / currentBook.questions.length) * 100);
    setScore(finalScore);
    setIsCompleted(true);
    onComplete?.(finalScore);
  };

  const handleReturnToLibrary = () => {
    setCurrentBook(null);
    setCurrentPage(0);
    setShowQuestions(false);
    setSelectedAnswers([]);
    setScore(0);
    setIsCompleted(false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Book Library View
  if (!currentBook) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2 flex items-center justify-center">
            <BookOpen className="w-6 h-6 mr-2" />
            Reading Library
          </h2>
          <p className="text-gray-600 dark:text-gray-400">Choose a book to start reading!</p>
        </div>

        <div className="grid gap-4">
          {availableBooks.map((book) => (
            <Card key={book.id} className="hover:shadow-lg transition-all duration-200 cursor-pointer" onClick={() => handleStartReading(book)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-800 dark:text-white mb-1">{book.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{book.theme}</p>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{book.grade} Grade</Badge>
                      <Badge className={getDifficultyColor(book.difficulty)}>
                        {book.difficulty}
                      </Badge>
                      <Badge variant="secondary">
                        {book.pages.length} pages
                      </Badge>
                    </div>
                  </div>
                  <div className="text-4xl ml-4">📖</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {availableBooks.length === 0 && (
          <Card>
            <CardContent className="text-center p-8">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold mb-2">No Books Available</h3>
              <p className="text-gray-600 dark:text-gray-400">
                We're working on adding books for your grade level!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Reading Completion View
  if (isCompleted) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="text-center p-8">
          <div className="text-6xl mb-4">
            {score >= 80 ? "🎉" : score >= 60 ? "😊" : "🤔"}
          </div>
          <h2 className="text-2xl font-bold mb-4">Reading Complete!</h2>
          <p className="text-xl mb-4">You scored {score}% on the comprehension questions!</p>
          
          <div className="mb-6">
            <Progress value={score} className="h-4" />
          </div>

          {score >= 80 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-center space-x-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span className="font-semibold text-yellow-800">Excellent Reading!</span>
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Button
              onClick={handleReturnToLibrary}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-600"
            >
              Back to Library
            </Button>
            <Button
              variant="outline"
              onClick={() => handleStartReading(currentBook)}
              className="w-full"
            >
              Read Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Questions View
  if (showQuestions) {
    const allAnswered = selectedAnswers.every(answer => answer !== null);
    
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center">
            <CheckCircle className="w-5 h-5 mr-2" />
            Reading Comprehension Questions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentBook.questions.map((question, qIndex) => (
            <div key={qIndex} className="space-y-3">
              <h3 className="font-semibold text-lg">
                Question {qIndex + 1}: {question.text}
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {question.options.map((option, oIndex) => (
                  <Button
                    key={oIndex}
                    variant={selectedAnswers[qIndex] === oIndex ? "default" : "outline"}
                    onClick={() => handleAnswerSelect(qIndex, oIndex)}
                    className="text-left justify-start h-auto p-3"
                    data-testid={`answer-${qIndex}-${oIndex}`}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </div>
          ))}

          <Button
            onClick={handleSubmitAnswers}
            disabled={!allAnswered}
            className="w-full bg-gradient-to-r from-purple-500 to-purple-600"
            data-testid="button-submit-answers"
          >
            Submit Answers
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Reading View
  const progress = ((currentPage + 1) / currentBook.pages.length) * 100;
  const currentPageData = currentBook.pages[currentPage];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Progress Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-lg">{currentBook.title}</h2>
            <Badge variant="secondary">
              Page {currentPage + 1} of {currentBook.pages.length}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Book Page */}
      <Card className="min-h-[400px]">
        <CardContent className="p-8 text-center">
          {currentPageData.illustration && (
            <div className="text-6xl mb-6 animate-bounce">
              {currentPageData.illustration}
            </div>
          )}
          <p className="text-lg leading-relaxed text-gray-800 dark:text-white mb-8">
            {currentPageData.content}
          </p>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button
          onClick={handlePrevPage}
          disabled={currentPage === 0}
          variant="outline"
          data-testid="button-prev-page"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>

        <Button
          onClick={handleReturnToLibrary}
          variant="outline"
          data-testid="button-close-book"
        >
          Close Book
        </Button>

        <Button
          onClick={handleNextPage}
          className="bg-gradient-to-r from-purple-500 to-purple-600"
          data-testid="button-next-page"
        >
          {currentPage === currentBook.pages.length - 1 ? "Answer Questions" : "Next"}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}