import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Gamepad2 } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-mono selection:bg-fuchsia-500/30 overflow-hidden relative flex flex-col crt-flicker">
      {/* Static Noise & Scanlines */}
      <div className="bg-noise"></div>
      <div className="scanlines"></div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none"></div>

      {/* Background ambient glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/20 blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-500/20 blur-[150px] pointer-events-none"></div>

      {/* Header */}
      <header className="w-full py-8 flex items-center justify-center relative z-10">
        <div className="flex items-center gap-4 px-8 py-4 bg-black border-2 border-cyan-500 shadow-[0_0_15px_rgba(0,255,255,0.5)] glitch-box">
          <Gamepad2 className="w-8 h-8 text-fuchsia-500 drop-shadow-[0_0_8px_rgba(255,0,255,0.8)]" />
          <h1 
            className="text-2xl md:text-3xl font-digital tracking-widest uppercase text-cyan-400 glitch-text"
            data-text="NEON SNAKE & BEATS"
          >
            NEON SNAKE <span className="text-fuchsia-500">&</span> BEATS
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col xl:flex-row items-center justify-center gap-12 xl:gap-24 p-6 relative z-10 max-w-7xl mx-auto w-full">
        
        {/* Left/Top: Music Player */}
        <div className="flex-shrink-0 w-full max-w-md xl:w-[400px] flex justify-center xl:justify-end">
          <MusicPlayer />
        </div>

        {/* Right/Center: Game */}
        <div className="flex-shrink-0 w-full xl:w-auto flex justify-center xl:justify-start">
          <SnakeGame />
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full py-8 text-center text-cyan-500/60 text-xs font-digital relative z-10 tracking-widest uppercase">
        <p className="glitch-text" data-text="SYSTEM ONLINE // AI STUDIO">SYSTEM ONLINE // AI STUDIO</p>
      </footer>
    </div>
  );
}

