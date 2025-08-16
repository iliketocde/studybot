import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ConfettiCelebrationProps {
  show: boolean;
  onComplete?: () => void;
}

export function ConfettiCelebration({ show, onComplete }: ConfettiCelebrationProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; color: string; rotation: number }>>([]);

  useEffect(() => {
    if (show) {
      const newParticles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][Math.floor(Math.random() * 6)],
        rotation: Math.random() * 360
      }));
      setParticles(newParticles);

      const timer = setTimeout(() => {
        setParticles([]);
        onComplete?.();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute w-3 h-3 rounded-full"
              style={{
                backgroundColor: particle.color,
                left: `${particle.x}%`,
                top: `${particle.y}%`,
              }}
              initial={{
                scale: 0,
                rotate: particle.rotation,
                y: 0,
              }}
              animate={{
                scale: [0, 1, 0.8, 0],
                rotate: particle.rotation + 180,
                y: [0, -100, -200, -300],
                x: [0, Math.random() * 100 - 50],
              }}
              transition={{
                duration: 2,
                ease: "easeOut",
              }}
            />
          ))}
          
          {/* Success message */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-green-500 text-white px-6 py-3 rounded-full font-bold text-lg shadow-lg">
              🎉 Awesome! 🎉
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function QuickCelebration({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="inline-block ml-2"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          exit={{ scale: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-2xl">🎉</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}