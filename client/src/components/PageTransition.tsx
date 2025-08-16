import { motion, AnimatePresence } from "framer-motion";
import { ReactNode } from "react";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

interface HoverCardProps {
  children: ReactNode;
  className?: string;
  scale?: number;
  duration?: number;
}

// Main page transition wrapper with slide and fade effects
export function PageTransition({ children, className = "" }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{
        duration: 0.4,
        ease: "easeOut"
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Container for staggered animations of child elements
export function StaggerContainer({ children, className = "", delay = 0 }: StaggerContainerProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            delayChildren: delay,
            staggerChildren: 0.1
          }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Individual items that animate in sequence within StaggerContainer
export function StaggerItem({ children, className = "", index = 0 }: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { 
          opacity: 0, 
          y: 20,
          scale: 0.95
        },
        visible: { 
          opacity: 1, 
          y: 0,
          scale: 1,
          transition: {
            duration: 0.4,
            ease: "easeOut"
          }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Hover effects for interactive cards and buttons
export function HoverCard({ children, className = "", scale = 1.02, duration = 0.2 }: HoverCardProps) {
  return (
    <motion.div
      whileHover={{ 
        scale,
        y: -2,
        transition: { duration }
      }}
      whileTap={{ 
        scale: 0.98,
        transition: { duration: 0.1 }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Slide in from different directions
export function SlideIn({ children, direction = "left", className = "" }: {
  children: ReactNode;
  direction?: "left" | "right" | "up" | "down";
  className?: string;
}) {
  const variants = {
    left: { x: -50 },
    right: { x: 50 },
    up: { y: -50 },
    down: { y: 50 }
  };

  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        ...variants[direction]
      }}
      animate={{ 
        opacity: 1, 
        x: 0, 
        y: 0 
      }}
      transition={{
        duration: 0.5,
        ease: "easeOut"
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Bouncy entrance animation
export function BounceIn({ children, delay = 0, className = "" }: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        scale: 0.3 
      }}
      animate={{ 
        opacity: 1, 
        scale: 1 
      }}
      transition={{
        delay,
        duration: 0.6,
        type: "spring",
        damping: 10,
        stiffness: 200
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Fade and scale animation
export function FadeScale({ children, delay = 0, className = "" }: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        scale: 0.8 
      }}
      animate={{ 
        opacity: 1, 
        scale: 1 
      }}
      transition={{
        delay,
        duration: 0.4,
        ease: "easeOut"
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Loading spinner with animation
export function LoadingSpinner({ size = "w-8 h-8", className = "" }: {
  size?: string;
  className?: string;
}) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: "linear"
      }}
      className={`${size} border-4 border-purple-200 border-t-purple-600 rounded-full ${className}`}
    />
  );
}

// Micro-interaction for buttons
export function PressableButton({ children, className = "", ...props }: {
  children: ReactNode;
  className?: string;
  [key: string]: any;
}) {
  return (
    <motion.button
      whileHover={{ 
        scale: 1.05,
        transition: { duration: 0.15 }
      }}
      whileTap={{ 
        scale: 0.95,
        transition: { duration: 0.1 }
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

// Floating animation for floating elements
export function FloatingElement({ children, className = "" }: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      animate={{
        y: [0, -10, 0],
        rotate: [0, 1, -1, 0]
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Success celebration animation
export function CelebrationPulse({ children, trigger = false, className = "" }: {
  children: ReactNode;
  trigger?: boolean;
  className?: string;
}) {
  return (
    <motion.div
      animate={trigger ? {
        scale: [1, 1.2, 1],
        rotate: [0, 5, -5, 0]
      } : {}}
      transition={{
        duration: 0.6,
        ease: "easeInOut"
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Modal/Dialog animation
export function ModalTransition({ children, isOpen, className = "" }: {
  children: ReactNode;
  isOpen: boolean;
  className?: string;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ 
            opacity: 0, 
            scale: 0.8,
            y: 50
          }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            y: 0
          }}
          exit={{ 
            opacity: 0, 
            scale: 0.8,
            y: 50
          }}
          transition={{
            duration: 0.3,
            ease: "easeOut"
          }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}