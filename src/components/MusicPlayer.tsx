import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  {
    title: "Neon Pulse",
    artist: "AI Generated",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    title: "Cybernetic Dreams",
    artist: "AI Generated",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    title: "Synthwave Rider",
    artist: "AI Generated",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio play failed:", e));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    nextTrack();
  };

  const currentTrack = TRACKS[currentTrackIndex];

  return (
    <div className="bg-black border-2 border-fuchsia-500 p-8 shadow-[0_0_20px_rgba(255,0,255,0.4)] w-full flex flex-col gap-6 relative overflow-hidden group glitch-box">
      <div className="flex items-center gap-5 relative z-10">
        <div className="w-14 h-14 bg-black border-2 border-cyan-500 flex items-center justify-center shadow-[0_0_10px_rgba(0,255,255,0.5)] flex-shrink-0">
          <Music className="text-cyan-400 w-7 h-7" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 
            className="text-cyan-400 font-digital truncate text-sm tracking-wide glitch-text" 
            data-text={currentTrack.title.toUpperCase()}
          >
            {currentTrack.title.toUpperCase()}
          </h3>
          <p className="text-fuchsia-500 text-xs font-mono uppercase tracking-widest mt-2 truncate">
            [{currentTrack.artist}]
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-8 mt-4 mb-2">
        <button 
          onClick={prevTrack}
          className="text-cyan-500 hover:text-cyan-300 transition-all hover:drop-shadow-[0_0_8px_rgba(0,255,255,0.8)]"
        >
          <SkipBack className="w-6 h-6" fill="currentColor" />
        </button>
        
        <button 
          onClick={togglePlay}
          className="relative flex items-center justify-center w-16 h-16 bg-black border-2 border-fuchsia-500 text-fuchsia-500 hover:bg-fuchsia-500 hover:text-black transition-colors shadow-[0_0_15px_rgba(255,0,255,0.4)] hover:shadow-[0_0_25px_rgba(255,0,255,0.8)]"
        >
          {isPlaying ? <Pause className="w-7 h-7" fill="currentColor" /> : <Play className="w-7 h-7 ml-1" fill="currentColor" />}
        </button>

        <button 
          onClick={nextTrack}
          className="text-cyan-500 hover:text-cyan-300 transition-all hover:drop-shadow-[0_0_8px_rgba(0,255,255,0.8)]"
        >
          <SkipForward className="w-6 h-6" fill="currentColor" />
        </button>
      </div>

      <div className="flex items-center gap-4 mt-4 relative z-10">
        <button onClick={() => setIsMuted(!isMuted)} className="text-cyan-400 hover:text-cyan-300 transition-colors">
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <div className="relative w-full h-3 bg-gray-900 border border-cyan-500/50 overflow-hidden group-hover:border-cyan-500 transition-colors">
          <div 
            className="absolute top-0 left-0 h-full bg-cyan-500 shadow-[0_0_10px_rgba(0,255,255,0.8)] pointer-events-none"
            style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
          ></div>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              setIsMuted(false);
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>

      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={handleEnded}
      />
    </div>
  );
}

