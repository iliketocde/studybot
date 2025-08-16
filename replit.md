# StudyQuest Mobile Learning App

## Overview

StudyQuest is a gamified mobile learning application built as a full-stack React web app optimized for mobile devices. The app combines educational content with interactive games and AI-powered tutoring to create an engaging learning experience for K-12 students. The application features a comprehensive study platform with subject-based learning, progress tracking, AI tutoring, and social learning elements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript running in a mobile-first responsive design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component system
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **API Design**: RESTful endpoints with structured JSON responses
- **Data Layer**: Drizzle ORM with PostgreSQL database schema
- **Storage**: PostgreSQL database storage implementation using Drizzle ORM
- **Session Management**: Express sessions with PostgreSQL session store

### Authentication & User Management
- **Authentication**: Session-based authentication with username/password
- **User Profiles**: Grade-level selection, subject preferences, and progress tracking
- **Authorization**: Session middleware for protected routes

### AI Integration
- **AI Service**: OpenAI GPT-4o integration for tutoring and content generation
- **Tutoring Strategy**: Socratic method implementation - guides learning through questions rather than direct answers
- **Content Generation**: Dynamic study materials, flashcards, and personalized learning paths

### Data Architecture
- **Database Schema**: PostgreSQL with tables for users, subjects, progress, games, study sessions, and AI conversations
- **Data Models**: Comprehensive type definitions with Zod validation schemas
- **Progress Tracking**: XP system, streaks, badges, and detailed learning analytics

### Mobile Optimization
- **Responsive Design**: Mobile-first approach with touch-friendly interfaces
- **Navigation**: Bottom tab navigation pattern optimized for mobile usage
- **Performance**: Optimized bundles and lazy loading for mobile networks

### Game System
- **Game Engine**: Web-based learning games with difficulty adaptation
- **Gamification**: XP rewards, achievement badges, streaks, and leaderboards
- **Content Integration**: Games tied to curriculum subjects and learning objectives

### Internal Lesson System
- **Khan Academy-Style Lessons**: Self-contained educational content within the app
- **Lesson Types**: Video lessons, reading materials, and interactive exercises
- **Content Structure**: Structured markdown content with embedded exercises and XP rewards
- **Progress Tracking**: Individual lesson completion and subject-level progress
- **Exercise System**: Multiple-choice questions with explanations and immediate feedback
- **Difficulty Progression**: Beginner to advanced lessons with unlock requirements
- **Celebration System**: Confetti animations and encouraging feedback for correct answers
- **Themed Content**: Adventure, Detective, and Superhero themes to make learning engaging

### Subject-Specific Games
- **Math Games**: Lightning Calculator, Equation Builder, Pattern Detective
- **Science Games**: Element Memory Match, Virtual Lab Experiment, Space Explorer
- **English Games**: Word Building Champion, Grammar Detective, Story Adventure
- **Game Types**: Speed challenges, puzzles, memory games, and interactive quizzes
- **Real-time Scoring**: Timer-based challenges with immediate feedback and celebrations
- **Difficulty Levels**: Easy, medium, and hard difficulty options with appropriate XP rewards

## External Dependencies

### Core Services
- **Database**: PostgreSQL with Neon serverless database hosting
- **AI Provider**: OpenAI API for GPT-4o language model
- **Authentication**: Express sessions with connect-pg-simple for PostgreSQL session storage

### Development & Deployment
- **Build System**: Vite with React plugin and TypeScript support
- **Development Tools**: Replit-specific plugins for cartographer and runtime error handling
- **Package Management**: npm with lock file for dependency management

### UI & Styling
- **Component Library**: Radix UI for accessible, unstyled components
- **Icons**: Lucide React for consistent iconography
- **Styling Framework**: Tailwind CSS with PostCSS for processing
- **Fonts**: Google Fonts integration for typography

### Frontend Libraries
- **HTTP Client**: Native fetch API with custom wrapper for API requests
- **Form Handling**: React Hook Form with Hookform resolvers for validation
- **Date Handling**: date-fns for date manipulation and formatting
- **Utilities**: Class variance authority for component variants, clsx for conditional classes

### Validation & Type Safety
- **Schema Validation**: Zod for runtime type checking and API validation
- **Database Types**: Drizzle Zod integration for type-safe database operations
- **TypeScript**: Full type coverage with strict configuration