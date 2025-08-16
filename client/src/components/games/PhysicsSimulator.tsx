import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  RotateCcw, 
  Trophy, 
  AlertTriangle,
  Zap,
  Target,
  Settings,
  Eye,
  Atom,
  Waves,
  Thermometer
} from "lucide-react";

interface PhysicsObject {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  radius: number;
  color: string;
  trail: { x: number; y: number }[];
  fixed: boolean;
}

interface PhysicsSimulation {
  id: number;
  name: string;
  description: string;
  objective: string;
  initialObjects: Omit<PhysicsObject, 'id' | 'trail'>[];
  gravity: number;
  friction: number;
  elasticity: number;
  timeScale: number;
  successCondition: (objects: PhysicsObject[]) => boolean;
  educationalContent: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'mechanics' | 'thermodynamics' | 'electromagnetism' | 'quantum';
  points: number;
}

interface PhysicsSimulatorProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

export function PhysicsSimulator({ onGameEnd, onBack }: PhysicsSimulatorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [currentSimulation, setCurrentSimulation] = useState(0);
  const [objects, setObjects] = useState<PhysicsObject[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [completedSimulations, setCompletedSimulations] = useState<number[]>([]);
  const [showControls, setShowControls] = useState(false);
  const [customGravity, setCustomGravity] = useState([9.8]);
  const [customFriction, setCustomFriction] = useState([0.99]);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [simulationStartTime, setSimulationStartTime] = useState(0);

  // Advanced physics simulations
  const simulations: PhysicsSimulation[] = [
    {
      id: 1,
      name: "Projectile Motion",
      description: "Launch projectiles and predict their trajectories",
      objective: "Hit the target by adjusting angle and velocity",
      initialObjects: [
        { x: 50, y: 350, vx: 15, vy: -12, mass: 1, radius: 5, color: '#ff6b6b', fixed: false },
        { x: 400, y: 380, vx: 0, vy: 0, mass: 0, radius: 15, color: '#4ecdc4', fixed: true }, // Target
      ],
      gravity: 9.8,
      friction: 0.99,
      elasticity: 0.7,
      timeScale: 1,
      successCondition: (objects) => {
        const projectile = objects[0];
        const target = objects[1];
        const distance = Math.sqrt(
          Math.pow(projectile.x - target.x, 2) + Math.pow(projectile.y - target.y, 2)
        );
        return distance < target.radius + projectile.radius;
      },
      educationalContent: "Projectile motion follows a parabolic path due to gravity. The horizontal velocity remains constant while vertical velocity changes due to gravitational acceleration.",
      difficulty: 'beginner',
      category: 'mechanics',
      points: 100
    },
    {
      id: 2,
      name: "Orbital Mechanics",
      description: "Create stable orbits around massive objects",
      objective: "Achieve a stable circular orbit",
      initialObjects: [
        { x: 200, y: 200, vx: 0, vy: 0, mass: 100, radius: 20, color: '#f9ca24', fixed: true }, // Central mass
        { x: 320, y: 200, vx: 0, vy: 8, mass: 1, radius: 5, color: '#6c5ce7', fixed: false }, // Satellite
      ],
      gravity: 50,
      friction: 1.0,
      elasticity: 1.0,
      timeScale: 1,
      successCondition: (objects) => {
        const satellite = objects[1];
        const center = objects[0];
        const distance = Math.sqrt(
          Math.pow(satellite.x - center.x, 2) + Math.pow(satellite.y - center.y, 2)
        );
        // Check if orbit is stable (distance stays within range)
        return distance > 100 && distance < 140 && 
               Math.abs(satellite.vx) > 5 && Math.abs(satellite.vy) > 5;
      },
      educationalContent: "Orbital velocity must balance gravitational pull. Too fast and you escape, too slow and you crash. v = √(GM/r)",
      difficulty: 'intermediate',
      category: 'mechanics',
      points: 200
    },
    {
      id: 3,
      name: "Collision Dynamics",
      description: "Study elastic and inelastic collisions",
      objective: "Predict collision outcomes using conservation laws",
      initialObjects: [
        { x: 100, y: 200, vx: 8, vy: 0, mass: 2, radius: 10, color: '#e17055', fixed: false },
        { x: 300, y: 200, vx: -4, vy: 0, mass: 1, radius: 8, color: '#74b9ff', fixed: false },
        { x: 500, y: 200, vx: 0, vy: 0, mass: 3, radius: 12, color: '#00b894', fixed: false },
      ],
      gravity: 0,
      friction: 1.0,
      elasticity: 0.9,
      timeScale: 1,
      successCondition: (objects) => {
        // Success when all objects are moving (conservation demonstrated)
        return objects.every(obj => Math.sqrt(obj.vx * obj.vx + obj.vy * obj.vy) > 1);
      },
      educationalContent: "Conservation of momentum: m₁v₁ + m₂v₂ = m₁v₁' + m₂v₂'. Energy may be conserved (elastic) or lost (inelastic).",
      difficulty: 'advanced',
      category: 'mechanics',
      points: 300
    },
    {
      id: 4,
      name: "Wave Interference",
      description: "Observe constructive and destructive interference",
      objective: "Create interference patterns by adjusting wave sources",
      initialObjects: [
        { x: 150, y: 200, vx: 0, vy: 0, mass: 0, radius: 8, color: '#fd79a8', fixed: true }, // Wave source 1
        { x: 350, y: 200, vx: 0, vy: 0, mass: 0, radius: 8, color: '#fdcb6e', fixed: true }, // Wave source 2
      ],
      gravity: 0,
      friction: 1.0,
      elasticity: 1.0,
      timeScale: 1,
      successCondition: (objects) => {
        // Success condition for wave demonstration (time-based)
        return timeElapsed > 10;
      },
      educationalContent: "Wave interference occurs when two waves meet. Constructive interference amplifies waves, destructive interference cancels them.",
      difficulty: 'intermediate',
      category: 'electromagnetism',
      points: 250
    }
  ];

  const currentSim = simulations[currentSimulation];

  // Initialize physics objects
  const initializeSimulation = useCallback(() => {
    const newObjects: PhysicsObject[] = currentSim.initialObjects.map((obj, index) => ({
      ...obj,
      id: index,
      trail: []
    }));
    setObjects(newObjects);
    setIsRunning(false);
    setTimeElapsed(0);
    setSimulationStartTime(Date.now());
    setCustomGravity([currentSim.gravity]);
    setCustomFriction([currentSim.friction]);
  }, [currentSim]);

  // Advanced physics engine
  const updatePhysics = useCallback(() => {
    setObjects(prevObjects => {
      const newObjects = [...prevObjects];
      const dt = 0.016 * currentSim.timeScale; // 60 FPS

      for (let i = 0; i < newObjects.length; i++) {
        const obj = newObjects[i];
        if (obj.fixed) continue;

        // Apply gravity
        if (currentSim.gravity > 0) {
          obj.vy += customGravity[0] * dt;
        }

        // Apply gravitational forces between objects (for orbital mechanics)
        if (currentSim.name === "Orbital Mechanics") {
          for (let j = 0; j < newObjects.length; j++) {
            if (i === j || newObjects[j].mass === 0) continue;
            
            const dx = newObjects[j].x - obj.x;
            const dy = newObjects[j].y - obj.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
              const force = (customGravity[0] * obj.mass * newObjects[j].mass) / (distance * distance);
              const fx = force * dx / distance;
              const fy = force * dy / distance;
              
              obj.vx += fx / obj.mass * dt;
              obj.vy += fy / obj.mass * dt;
            }
          }
        }

        // Apply friction
        obj.vx *= customFriction[0];
        obj.vy *= customFriction[0];

        // Update position
        obj.x += obj.vx * dt;
        obj.y += obj.vy * dt;

        // Boundary collision with elasticity
        const canvas = canvasRef.current;
        if (canvas) {
          if (obj.x - obj.radius < 0 || obj.x + obj.radius > canvas.width) {
            obj.vx *= -currentSim.elasticity;
            obj.x = Math.max(obj.radius, Math.min(canvas.width - obj.radius, obj.x));
          }
          if (obj.y - obj.radius < 0 || obj.y + obj.radius > canvas.height) {
            obj.vy *= -currentSim.elasticity;
            obj.y = Math.max(obj.radius, Math.min(canvas.height - obj.radius, obj.y));
          }
        }

        // Object-to-object collision detection
        for (let j = i + 1; j < newObjects.length; j++) {
          const other = newObjects[j];
          if (other.fixed && obj.mass === 0) continue;
          
          const dx = other.x - obj.x;
          const dy = other.y - obj.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const minDistance = obj.radius + other.radius;

          if (distance < minDistance) {
            // Collision response with conservation of momentum
            const overlap = minDistance - distance;
            const separationX = dx / distance * overlap * 0.5;
            const separationY = dy / distance * overlap * 0.5;

            if (!obj.fixed) {
              obj.x -= separationX;
              obj.y -= separationY;
            }
            if (!other.fixed) {
              other.x += separationX;
              other.y += separationY;
            }

            // Velocity exchange (elastic collision)
            if (!obj.fixed && !other.fixed) {
              const totalMass = obj.mass + other.mass;
              const relativeVelocityX = obj.vx - other.vx;
              const relativeVelocityY = obj.vy - other.vy;

              const impulse = 2 * (relativeVelocityX * dx + relativeVelocityY * dy) / (distance * totalMass);

              obj.vx -= impulse * other.mass * dx / distance * currentSim.elasticity;
              obj.vy -= impulse * other.mass * dy / distance * currentSim.elasticity;
              other.vx += impulse * obj.mass * dx / distance * currentSim.elasticity;
              other.vy += impulse * obj.mass * dy / distance * currentSim.elasticity;
            }
          }
        }

        // Update trail for visualization
        obj.trail.push({ x: obj.x, y: obj.y });
        if (obj.trail.length > 100) {
          obj.trail.shift();
        }
      }

      return newObjects;
    });
  }, [currentSim, customGravity, customFriction]);

  // Advanced rendering with particle effects
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Clear canvas with fade effect
    ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Render wave interference patterns
    if (currentSim.name === "Wave Interference") {
      const time = Date.now() * 0.005;
      ctx.globalAlpha = 0.3;
      
      for (let x = 0; x < canvas.width; x += 4) {
        for (let y = 0; y < canvas.height; y += 4) {
          let amplitude = 0;
          
          objects.forEach(source => {
            const distance = Math.sqrt((x - source.x) ** 2 + (y - source.y) ** 2);
            amplitude += Math.sin(time - distance * 0.05) * Math.exp(-distance * 0.005);
          });
          
          const intensity = Math.abs(amplitude) * 255;
          ctx.fillStyle = `rgb(${intensity}, ${intensity * 0.5}, ${intensity * 0.8})`;
          ctx.fillRect(x, y, 4, 4);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Render object trails
    objects.forEach(obj => {
      if (obj.trail.length > 1) {
        ctx.strokeStyle = obj.color + '40';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(obj.trail[0].x, obj.trail[0].y);
        for (let i = 1; i < obj.trail.length; i++) {
          ctx.lineTo(obj.trail[i].x, obj.trail[i].y);
        }
        ctx.stroke();
      }
    });

    // Render objects with advanced effects
    objects.forEach(obj => {
      // Glow effect
      const gradient = ctx.createRadialGradient(obj.x, obj.y, 0, obj.x, obj.y, obj.radius * 2);
      gradient.addColorStop(0, obj.color);
      gradient.addColorStop(1, obj.color + '00');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(obj.x, obj.y, obj.radius * 2, 0, Math.PI * 2);
      ctx.fill();

      // Main object
      ctx.fillStyle = obj.color;
      ctx.beginPath();
      ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
      ctx.fill();

      // Object details
      if (obj.mass > 0) {
        ctx.fillStyle = 'white';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(obj.mass.toString(), obj.x, obj.y + 3);
      }

      // Velocity vectors (for educational purposes)
      if (showControls && !obj.fixed) {
        ctx.strokeStyle = 'yellow';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(obj.x, obj.y);
        ctx.lineTo(obj.x + obj.vx * 5, obj.y + obj.vy * 5);
        ctx.stroke();
        
        // Arrow head
        const angle = Math.atan2(obj.vy, obj.vx);
        const arrowLength = 8;
        ctx.beginPath();
        ctx.moveTo(obj.x + obj.vx * 5, obj.y + obj.vy * 5);
        ctx.lineTo(
          obj.x + obj.vx * 5 - arrowLength * Math.cos(angle - Math.PI / 6),
          obj.y + obj.vy * 5 - arrowLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(obj.x + obj.vx * 5, obj.y + obj.vy * 5);
        ctx.lineTo(
          obj.x + obj.vx * 5 - arrowLength * Math.cos(angle + Math.PI / 6),
          obj.y + obj.vy * 5 - arrowLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      }
    });

    // Render grid for reference
    if (showControls) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }
  }, [objects, showControls, currentSim]);

  // Animation loop
  useEffect(() => {
    if (isRunning) {
      const animate = () => {
        updatePhysics();
        render();
        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    } else {
      render();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, updatePhysics, render]);

  // Check success condition
  useEffect(() => {
    if (isRunning && currentSim.successCondition(objects)) {
      setIsRunning(false);
      setScore(prev => prev + currentSim.points);
      setCompletedSimulations(prev => [...prev, currentSimulation]);
      
      setTimeout(() => {
        if (currentSimulation + 1 >= simulations.length) {
          endGame();
        } else {
          setCurrentSimulation(prev => prev + 1);
        }
      }, 2000);
    }
  }, [objects, currentSim, currentSimulation, isRunning]);

  // Update time elapsed
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        setTimeElapsed((Date.now() - simulationStartTime) / 1000);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isRunning, simulationStartTime]);

  // Initialize first simulation
  useEffect(() => {
    if (gameStarted) {
      initializeSimulation();
    }
  }, [gameStarted, currentSimulation, initializeSimulation]);

  const startGame = () => {
    setGameStarted(true);
    setCurrentSimulation(0);
    setScore(0);
    setCompletedSimulations([]);
  };

  const endGame = () => {
    setGameEnded(true);
    const finalScore = score;
    const xpEarned = Math.round(finalScore * 1.5);
    onGameEnd(finalScore, xpEarned);
  };

  const resetSimulation = () => {
    initializeSimulation();
    setIsRunning(false);
  };

  if (!gameStarted) {
    return (
      <div className="mobile-container bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Atom className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Physics Simulator</h1>
            <p className="text-lg opacity-90">Interactive physics experiments</p>
          </motion.div>

          <motion.div
            className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm backdrop-blur-md"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="font-semibold mb-4 text-center">Advanced Features</h3>
            <ul className="space-y-2 text-sm">
              <li>• Real-time physics simulation</li>
              <li>• Interactive parameter controls</li>
              <li>• Velocity vector visualization</li>
              <li>• Particle trail effects</li>
              <li>• Educational explanations</li>
              <li>• Multiple physics domains</li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              onClick={startGame}
              size="lg"
              className="bg-white text-blue-600 hover:bg-gray-100 font-bold px-8 py-3"
              data-testid="button-start-physics"
            >
              <Zap className="w-5 h-5 mr-2" />
              Start Simulation
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const totalPossibleScore = simulations.reduce((sum, sim) => sum + sim.points, 0);
    const scorePercentage = (score / totalPossibleScore) * 100;
    const needsRetry = scorePercentage < 50;

    return (
      <div className={`mobile-container ${needsRetry ? 'bg-gradient-to-br from-orange-600 to-red-700' : 'bg-gradient-to-br from-green-500 via-emerald-600 to-teal-700'}`}>
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              {needsRetry ? <AlertTriangle className="w-10 h-10" /> : <Trophy className="w-10 h-10" />}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {needsRetry ? 'Physics Needs Practice!' : 'Physics Master!'}
            </h1>
            <p className="text-lg opacity-90">
              {needsRetry 
                ? `You scored ${Math.round(scorePercentage)}%. Study the concepts more!` 
                : `Excellent understanding of physics principles!`}
            </p>
          </motion.div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm text-center backdrop-blur-md">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-2xl font-bold text-yellow-300">{score}</div>
                <div className="text-xs opacity-80">Total Score</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-300">{completedSimulations.length}</div>
                <div className="text-xs opacity-80">Completed</div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Simulations</h4>
              {simulations.map((sim, index) => (
                <div key={sim.id} className="flex justify-between text-xs">
                  <span>{sim.name}</span>
                  <span>{completedSimulations.includes(index) ? '✅' : '❌'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 w-full max-w-sm">
            {needsRetry ? (
              <>
                <Button
                  onClick={startGame}
                  className="w-full bg-orange-500 text-white hover:bg-orange-600 font-bold"
                  data-testid="button-retry-physics"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Try Again - Master Physics!
                </Button>
                <div className="p-3 bg-white bg-opacity-10 rounded-lg text-center">
                  <p className="text-sm">
                    Review the educational content and experiment with different parameters!
                  </p>
                </div>
              </>
            ) : (
              <>
                <Button
                  onClick={startGame}
                  className="w-full bg-white text-green-600 hover:bg-gray-100 font-bold"
                  data-testid="button-play-again-physics"
                >
                  <Atom className="w-4 h-4 mr-2" />
                  Simulate Again
                </Button>
                <Button
                  onClick={onBack}
                  variant="outline"
                  className="w-full border-white text-white hover:bg-white hover:text-green-600"
                  data-testid="button-back-to-games"
                >
                  Back to Games
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <div className="flex flex-col h-full text-white">
        {/* Header */}
        <div className="p-4 bg-black bg-opacity-20 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="text-white hover:bg-white hover:bg-opacity-20"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="border-white text-white">
                {currentSim.category}
              </Badge>
              <div className="flex items-center space-x-1">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="font-bold" data-testid="text-score">{score}</span>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h2 className="text-lg font-bold">{currentSim.name}</h2>
            <p className="text-sm opacity-90 mb-2">{currentSim.description}</p>
            <Badge className={`${currentSim.difficulty === 'advanced' ? 'bg-red-500' : currentSim.difficulty === 'intermediate' ? 'bg-yellow-500' : 'bg-green-500'}`}>
              {currentSim.difficulty} • {currentSim.points} pts
            </Badge>
          </div>

          <div className="text-sm mb-4 p-3 bg-blue-500 bg-opacity-20 rounded-lg">
            <strong>Objective:</strong> {currentSim.objective}
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative">
          <canvas
            ref={canvasRef}
            width={500}
            height={400}
            className="w-full h-full bg-slate-800 border border-slate-600"
            onClick={(e) => {
              // Allow user interaction for some simulations
              const rect = canvasRef.current?.getBoundingClientRect();
              if (rect) {
                const x = (e.clientX - rect.left) * (500 / rect.width);
                const y = (e.clientY - rect.top) * (400 / rect.height);
                
                // Add interaction logic here for advanced simulations
              }
            }}
          />
        </div>

        {/* Controls */}
        <div className="p-4 bg-black bg-opacity-20 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex space-x-2">
              <Button
                onClick={() => setIsRunning(!isRunning)}
                size="sm"
                className="bg-green-500 hover:bg-green-600"
                data-testid="button-play-pause"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
              <Button
                onClick={resetSimulation}
                size="sm"
                variant="outline"
                className="border-white text-white"
                data-testid="button-reset"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => setShowControls(!showControls)}
                size="sm"
                variant="outline"
                className="border-white text-white"
                data-testid="button-show-controls"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="text-sm">
              Time: {timeElapsed.toFixed(1)}s
            </div>
          </div>

          {showControls && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4"
            >
              <div>
                <label className="text-sm">Gravity: {customGravity[0]}</label>
                <Slider
                  value={customGravity}
                  onValueChange={setCustomGravity}
                  max={20}
                  min={0}
                  step={0.1}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm">Friction: {customFriction[0]}</label>
                <Slider
                  value={customFriction}
                  onValueChange={setCustomFriction}
                  max={1}
                  min={0.9}
                  step={0.01}
                  className="mt-1"
                />
              </div>
            </motion.div>
          )}

          <div className="text-xs mt-4 p-3 bg-gray-800 bg-opacity-50 rounded-lg">
            <strong>Physics Concept:</strong> {currentSim.educationalContent}
          </div>
        </div>
      </div>
    </div>
  );
}