'use client';

import { useEffect } from 'react';

interface DrumItem {
  id: string;
  name: string;
  key: string;
  color: string;
  position: string;
  size: string;
  note: string;
}

interface InteractiveDrumKitProps {
  playDrum: (drumId: string) => void;
  activeDrums: Record<string, boolean>;
  drumConfig: DrumItem[]; // Updated type
}

export default function InteractiveDrumKit({ 
  playDrum, 
  activeDrums, 
  drumConfig 
}: InteractiveDrumKitProps) {
  // Setup keyboard listeners for 10 drums
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyMap: Record<string, string> = {
        'a': 'kick',
        's': 'snare',
        'd': 'hihat',
        'f': 'tom1',
        'g': 'tom2',
        'h': 'cymbal',
        'j': 'ride',
        'k': 'cowbell',
        'l': 'clap',
        ';': 'rimshot',
        // Add alternative keys
        ' ': 'kick', // Space for kick
        'q': 'ride', // Additional shortcuts
        'w': 'cowbell',
        'e': 'clap',
        'r': 'rimshot'
      };
      
      const drumId = keyMap[e.key.toLowerCase()];
      if (drumId) {
        e.preventDefault();
        playDrum(drumId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playDrum]);

  return (
    <div className="relative w-full h-[500px] bg-gradient-to-b from-gray-900 to-black rounded-3xl p-8 shadow-2xl overflow-hidden border border-gray-700">
      {/* Studio background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-800/20 to-gray-900/20"></div>
      
      {/* Studio floor */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-800 to-transparent"></div>
      
      {/* Studio lines perspective */}
      <div className="absolute bottom-0 left-0 right-0 h-32">
        <div className="absolute bottom-0 left-1/2 w-1 h-24 bg-gradient-to-t from-gray-600/50 to-transparent transform -translate-x-1/2"></div>
        <div className="absolute bottom-8 left-1/2 w-96 h-1 bg-gradient-to-r from-transparent via-gray-600/30 to-transparent transform -translate-x-1/2"></div>
      </div>
      
      {/* Drums */}
      {drumConfig.map((drum) => {
        const isActive = activeDrums[drum.id];
        const isCymbal = drum.id.includes('cymbal') || drum.id === 'ride';
        
        return (
          <button
            key={drum.id}
            onClick={() => playDrum(drum.id)}
            className={`
              absolute ${drum.position} ${drum.size}
              ${isCymbal ? 'rounded-lg' : 'rounded-full'}
              flex flex-col items-center justify-center
              transition-all duration-150
              ${isActive ? 'scale-110 z-50' : 'hover:scale-105 z-40'}
              cursor-pointer group
            `}
          >
            {/* Drum body */}
            <div className={`
              absolute inset-0 ${isCymbal ? 'rounded-lg' : 'rounded-full'}
              bg-gradient-to-br ${drum.color}
              ${isActive ? 'opacity-100 brightness-125' : 'opacity-90 group-hover:brightness-110'}
              transition-all duration-150
              shadow-xl
            `}></div>
            
            {/* Active hit effect */}
            {isActive && (
              <>
                <div className="absolute inset-0 bg-white/20 animate-ping rounded-full"></div>
                <div className="absolute inset-0 border-4 border-white/30 rounded-full animate-pulse"></div>
              </>
            )}
            
            {/* Drum rim */}
            <div className={`
              absolute inset-0 ${isCymbal ? 'rounded-lg' : 'rounded-full'}
              border-4 ${isActive ? 'border-white/80' : 'border-gray-800/50'}
              transition-colors duration-150
            `}></div>
            
            {/* Drum label */}
            <div className="relative z-10 text-center pointer-events-none">
              <div className={`
                font-bold text-white text-shadow-lg
                ${isActive ? 'text-lg' : 'text-md'}
                transition-all duration-150
              `}>
                {drum.name}
              </div>
              <div className={`
                text-xs mt-1 px-2 py-1 rounded-full
                ${isActive 
                  ? 'bg-white/20 text-white' 
                  : 'bg-black/30 text-gray-300'
                }
                transition-all duration-150
              `}>
                {drum.key}
              </div>
              
              {/* Note indicator */}
              <div className="mt-2 text-[10px] text-gray-400 font-mono">
                {drum.note}
              </div>
            </div>
            
            {/* Hover effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-full"></div>
            </div>
          </button>
        );
      })}
      
      {/* Additional stands and hardware for more drums */}
      <div className="absolute top-32 left-32 w-2 h-40 bg-gradient-to-b from-gray-600 to-gray-800 transform rotate-12"></div>
      <div className="absolute top-28 right-40 w-2 h-32 bg-gradient-to-b from-gray-600 to-gray-800 transform -rotate-6"></div>
      <div className="absolute top-20 left-40 w-2 h-24 bg-gradient-to-b from-gray-600 to-gray-800 transform -rotate-12"></div>
      <div className="absolute top-16 right-20 w-2 h-28 bg-gradient-to-b from-gray-600 to-gray-800 transform rotate-8"></div>
      <div className="absolute bottom-24 left-12 w-2 h-36 bg-gradient-to-b from-gray-600 to-gray-800 transform rotate-45"></div>
      <div className="absolute bottom-32 right-16 w-2 h-32 bg-gradient-to-b from-gray-600 to-gray-800 transform -rotate-30"></div>
      
      {/* Instruction - Now shows all 10 keys */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-700 max-w-4xl overflow-x-auto">
        <div className="flex items-center space-x-4 text-sm whitespace-nowrap">
          <span className="text-gray-300">Click drums or press</span>
          {drumConfig.slice(0, 5).map(drum => (
            <kbd key={drum.id} className="px-2 py-1 bg-gray-800 rounded text-xs min-w-[24px] text-center">
              {drum.key}
            </kbd>
          ))}
          <span className="text-gray-400">...</span>
          {drumConfig.slice(5).map(drum => (
            <kbd key={drum.id} className="px-2 py-1 bg-gray-800 rounded text-xs min-w-[24px] text-center">
              {drum.key}
            </kbd>
          ))}
        </div>
      </div>
      
      {/* Studio label */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
        <div className="px-4 py-2 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-full border border-cyan-500/30">
          <span className="text-cyan-300 font-semibold text-sm">PRO DRUM KIT (10 Drums)</span>
        </div>
      </div>

      {/* Drum count indicator */}
      <div className="absolute top-4 right-4">
        <div className="px-3 py-1 bg-gray-900/70 rounded-full border border-gray-700">
          <span className="text-xs text-gray-300">
            {drumConfig.length} Drums
          </span>
        </div>
      </div>
    </div>
  );
}