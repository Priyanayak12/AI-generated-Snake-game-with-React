import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, RotateCcw } from 'lucide-react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 100;

type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const directionRef = useRef(direction);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const trailRef = useRef<{x: number, y: number, opacity: number}[]>([]);

  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { foodRef.current = food; }, [food]);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      isOccupied = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is interacting with an input (like volume slider)
      if (document.activeElement?.tagName === 'INPUT') return;

      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        if (gameOver) resetGame();
        else setIsPaused(p => !p);
        return;
      }

      if (gameOver || isPaused) return;

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          // We don't pop, snake grows
          // We will handle score and food update outside this updater
        } else {
          const popped = newSnake.pop();
          if (popped) {
            trailRef.current.push({ x: popped.x, y: popped.y, opacity: 1 });
          }
        }

        return newSnake;
      });
      setDirection(directionRef.current);
    };

    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const intervalId = setInterval(moveSnake, speed);

    return () => clearInterval(intervalId);
  }, [food, gameOver, isPaused, score]);

  // Handle food collision outside the snake updater
  useEffect(() => {
    if (snake.length === 0) return;
    const head = snake[0];
    if (head.x === food.x && head.y === food.y) {
      setScore(s => {
        const newScore = s + 10;
        setHighScore(h => Math.max(h, newScore));
        return newScore;
      });
      setFood(generateFood(snake));
    }
  }, [snake, food, generateFood]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      // Clear canvas
      ctx.fillStyle = '#050505'; // Very dark gray/black
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid lines (optional, for neon effect)
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
      }

      const currentFood = foodRef.current;
      const currentSnake = snakeRef.current;

      // Draw food (Neon Pink/Fuchsia) with pulse
      const time = Date.now() / 150;
      const pulse = Math.sin(time) * 2;
      
      ctx.shadowBlur = 15 + pulse * 2;
      ctx.shadowColor = '#f0f';
      ctx.fillStyle = '#f0f';
      ctx.beginPath();
      ctx.rect(
        currentFood.x * CELL_SIZE + 2,
        currentFood.y * CELL_SIZE + 2,
        CELL_SIZE - 4,
        CELL_SIZE - 4
      );
      ctx.fill();

      // Update and draw trail
      trailRef.current.forEach(particle => {
        particle.opacity -= 0.04; // Fade out speed
        if (particle.opacity > 0) {
          ctx.shadowBlur = 10 * particle.opacity;
          ctx.shadowColor = '#0ff';
          ctx.fillStyle = `rgba(0, 255, 255, ${particle.opacity * 0.6})`;
          
          const size = (CELL_SIZE - 4) * particle.opacity;
          const offset = (CELL_SIZE - size) / 2;
          
          ctx.beginPath();
          ctx.rect(
            particle.x * CELL_SIZE + offset,
            particle.y * CELL_SIZE + offset,
            size,
            size
          );
          ctx.fill();
        }
      });
      trailRef.current = trailRef.current.filter(p => p.opacity > 0);

      // Draw snake (Neon Cyan)
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#0ff';
      
      currentSnake.forEach((segment, index) => {
        const ratio = 1 - (index / currentSnake.length);
        
        if (index === 0) {
          ctx.fillStyle = '#fff'; // Head is bright white
          ctx.shadowBlur = 20;
        } else {
          ctx.fillStyle = `rgba(0, 255, 255, ${0.4 + 0.6 * ratio})`; // Body fades towards tail
          ctx.shadowBlur = 10 * ratio;
        }
        
        ctx.beginPath();
        ctx.rect(
          segment.x * CELL_SIZE + 1,
          segment.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );
        ctx.fill();
      });

      // Reset shadow for other drawing
      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center justify-center w-full mb-2">
        <div 
          className="text-cyan-400 text-5xl md:text-7xl font-digital tracking-widest glitch-text"
          data-text={score.toString().padStart(4, '0')}
        >
          {score.toString().padStart(4, '0')}
        </div>
        <div className="mt-4 flex items-center gap-2 text-fuchsia-500 text-sm md:text-lg font-digital drop-shadow-[0_0_8px_rgba(255,0,255,0.8)]">
          <Trophy className="w-5 h-5" /> HIGH: {highScore.toString().padStart(4, '0')}
        </div>
      </div>

      <div className="relative p-2 bg-black border-2 border-cyan-500 shadow-[0_0_20px_rgba(0,255,255,0.4)] glitch-box">
        <div className="relative bg-[#050505] border border-fuchsia-500/50">
          <canvas
            ref={canvasRef}
            width={GRID_SIZE * CELL_SIZE}
            height={GRID_SIZE * CELL_SIZE}
            className="block"
          />
          
          {(gameOver || isPaused) && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10 border-2 border-fuchsia-500">
              {gameOver ? (
                <>
                  <h2 
                    className="text-2xl md:text-3xl font-digital text-fuchsia-500 mb-4 drop-shadow-[0_0_15px_rgba(255,0,255,0.8)] tracking-widest uppercase glitch-text"
                    data-text="GAME OVER"
                  >
                    GAME OVER
                  </h2>
                  <p className="text-cyan-400 font-mono mb-8 text-xl">SCORE: {score.toString().padStart(4, '0')}</p>
                  <button 
                    onClick={resetGame}
                    className="flex items-center gap-2 px-6 py-3 bg-black border-2 border-cyan-500 text-cyan-400 font-digital text-sm uppercase tracking-widest hover:bg-cyan-500 hover:text-black transition-colors shadow-[0_0_15px_rgba(0,255,255,0.4)] hover:shadow-[0_0_25px_rgba(0,255,255,0.8)]"
                  >
                    <RotateCcw className="w-5 h-5" /> RESTART
                  </button>
                </>
              ) : (
                <>
                  <h2 
                    className="text-2xl md:text-3xl font-digital text-cyan-400 mb-8 drop-shadow-[0_0_15px_rgba(0,255,255,0.8)] tracking-widest uppercase glitch-text"
                    data-text="PAUSED"
                  >
                    PAUSED
                  </h2>
                  <button 
                    onClick={() => setIsPaused(false)}
                    className="flex items-center gap-2 px-6 py-3 bg-black border-2 border-fuchsia-500 text-fuchsia-500 font-digital text-sm uppercase tracking-widest hover:bg-fuchsia-500 hover:text-black transition-colors shadow-[0_0_15px_rgba(255,0,255,0.4)] hover:shadow-[0_0_25px_rgba(255,0,255,0.8)]"
                  >
                    RESUME
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row gap-4 mt-4">
        <div className="px-4 py-2 bg-black border border-cyan-500/50 text-cyan-400 text-sm font-mono tracking-widest uppercase">
          [W A S D] / [ARROWS] : MOVE
        </div>
        <div className="px-4 py-2 bg-black border border-fuchsia-500/50 text-fuchsia-500 text-sm font-mono tracking-widest uppercase">
          [SPACE] : PAUSE
        </div>
      </div>
    </div>
  );
}

