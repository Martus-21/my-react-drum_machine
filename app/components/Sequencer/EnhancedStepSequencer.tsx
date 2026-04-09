// app/components/Sequencer/EnhancedStepSequencer.tsx - FIXED VERSION
'use client';

import { useState, useEffect } from 'react';
import { 
  Play, 
  Square, 
  SkipBack, 
  SkipForward, 
  RotateCcw,
  Zap,
  Volume2,
  Pause,
  Trash2
} from 'lucide-react';

interface EnhancedStepSequencerProps {
  tempo: number;
  onTempoChange: (tempo: number) => void;
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  sequence?: boolean[][]; // Make optional with ?
  currentStep: number;
  onToggleStep: (trackIndex: number, stepIndex: number) => void;
  drumConfig: Array<{ id: string; name: string; color: string }>;
  onClear: () => void;
  onGenerateRandom: () => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
}

export default function EnhancedStepSequencer({
  tempo,
  onTempoChange,
  isPlaying,
  onPlay,
  onStop,
  sequence,
  currentStep,
  onToggleStep,
  drumConfig,
  onClear,
  onGenerateRandom,
  volume,
  onVolumeChange
}: EnhancedStepSequencerProps) {
  const [selectedTrack, setSelectedTrack] = useState<number>(0);
  const [isLooping, setIsLooping] = useState(true);
  const [quantize, setQuantize] = useState(true);

  // Initialize with default sequence if undefined
  const safeSequence = sequence || Array(6).fill(null).map(() => Array(16).fill(false));
  
  // Calculate pattern density
  const patternDensity = safeSequence.flat().filter(step => step).length;
  const maxSteps = safeSequence.length * safeSequence[0].length;
  const densityPercentage = Math.round((patternDensity / maxSteps) * 100);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Space to play/pause
      if (e.code === 'Space') {
        e.preventDefault();
        if (isPlaying) onStop();
        else onPlay();
      }
      // Arrow keys to navigate tracks
      if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        e.preventDefault();
        setSelectedTrack(prev => {
          if (e.code === 'ArrowUp') return Math.max(0, prev - 1);
          return Math.min(drumConfig.length - 1, prev + 1);
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, onPlay, onStop, drumConfig.length]);

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-gray-700/50 shadow-2xl">
      {/* Header with controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center">
            <Square className="mr-2 text-cyan-400" size={24} />
            Step Sequencer
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            {patternDensity} steps active • {densityPercentage}% density
          </p>
        </div>
        
        {/* Transport controls */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={onGenerateRandom}
              className="p-2 bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all"
              title="Generate random pattern"
            >
              <Zap size={20} />
            </button>
            
            <button
              onClick={onClear}
              className="p-2 bg-gradient-to-r from-gray-700 to-gray-800 rounded-lg hover:from-gray-800 hover:to-gray-900 transition-all"
              title="Clear all steps"
            >
              <Trash2 size={20} />
            </button>
            
            <button
              onClick={() => setIsLooping(!isLooping)}
              className={`p-2 rounded-lg transition-all ${isLooping 
                ? 'bg-gradient-to-r from-green-600 to-green-700' 
                : 'bg-gradient-to-r from-gray-700 to-gray-800'
              }`}
              title={isLooping ? 'Looping enabled' : 'Looping disabled'}
            >
              <RotateCcw size={20} className={isLooping ? 'text-white' : 'text-gray-400'} />
            </button>
            
            <button
              onClick={isPlaying ? onStop : onPlay}
              className={`p-3 rounded-full flex items-center justify-center transition-all ${isPlaying
                ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
                : 'bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800'
              }`}
            >
              {isPlaying ? (
                <Pause size={24} className="text-white" />
              ) : (
                <Play size={24} className="text-white ml-1" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Tempo and Volume Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="flex items-center text-gray-300">
              <SkipBack size={16} className="mr-2" />
              BPM
            </label>
            <span className="font-mono bg-gray-800/50 px-3 py-1 rounded">
              {tempo}
            </span>
          </div>
          <input
            type="range"
            min="40"
            max="220"
            value={tempo}
            onChange={(e) => onTempoChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>Slow</span>
            <span>Medium</span>
            <span>Fast</span>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="flex items-center text-gray-300">
              <Volume2 size={16} className="mr-2" />
              Volume
            </label>
            <span className="font-mono bg-gray-800/50 px-3 py-1 rounded">
              {Math.round(volume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
        </div>
      </div>

      {/* Sequencer Grid */}
      <div className="mb-6 overflow-x-auto">
        <div className="min-w-max">
          {/* Track headers */}
          <div className="flex mb-4">
            <div className="w-32"></div>
            <div className="flex">
              {Array.from({ length: 16 }, (_, i) => (
                <div
                  key={i}
                  className={`w-10 h-10 flex items-center justify-center font-mono text-sm ${
                    currentStep === i
                      ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-cyan-300'
                      : i % 4 === 0
                      ? 'text-gray-400 bg-gray-800/30'
                      : 'text-gray-500'
                  }`}
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>

          {/* Sequencer tracks */}
          {drumConfig.map((drum, trackIndex) => (
            <div key={drum.id} className="flex items-center mb-2">
              {/* Track label */}
              <div className="w-32 pr-4">
                <div className={`
                  flex items-center justify-between px-3 py-2 rounded-lg
                  ${selectedTrack === trackIndex 
                    ? 'bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700' 
                    : 'bg-gray-800/30'
                  }
                `}>
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${drum.color}`} />
                    <span className="font-semibold">{drum.name}</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    {safeSequence[trackIndex]?.filter(Boolean).length || 0}
                  </div>
                </div>
              </div>

              {/* Steps */}
              <div className="flex">
                {Array.from({ length: 16 }, (_, stepIndex) => {
                  const isActive = safeSequence[trackIndex]?.[stepIndex];
                  const isCurrent = currentStep === stepIndex;
                  const isBeat = stepIndex % 4 === 0;
                  
                  return (
                    <button
                      key={stepIndex}
                      onClick={() => onToggleStep(trackIndex, stepIndex)}
                      className={`
                        w-10 h-10 m-0.5 rounded-lg border-2 transition-all duration-150
                        flex items-center justify-center
                        ${isActive 
                          ? `${drum.color} border-white/50 shadow-lg scale-105` 
                          : 'bg-gray-800 border-gray-700 hover:bg-gray-700'
                        }
                        ${isCurrent 
                          ? 'ring-2 ring-cyan-400 ring-opacity-70' 
                          : isBeat 
                          ? 'border-gray-600' 
                          : 'border-gray-800'
                        }
                        ${selectedTrack === trackIndex ? 'ring-1 ring-white/20' : ''}
                      `}
                      title={`${drum.name} - Step ${stepIndex + 1}`}
                    >
                      {isActive && (
                        <div className="w-3 h-3 rounded-full bg-white/90"></div>
                      )}
                      {isCurrent && (
                        <div className="absolute w-3 h-3 rounded-full bg-cyan-400 animate-ping"></div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pattern controls */}
      <div className="flex flex-wrap gap-4 items-center justify-between pt-6 border-t border-gray-800/50">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="quantize"
              checked={quantize}
              onChange={(e) => setQuantize(e.target.checked)}
              className="rounded accent-cyan-400"
            />
            <label htmlFor="quantize" className="text-sm text-gray-300">
              Quantize
            </label>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="text-sm text-gray-400">Pattern:</div>
            <select className="bg-gray-800 border border-gray-700 rounded px-3 py-1 text-sm">
              <option>Basic Beat</option>
              <option>Hip Hop</option>
              <option>Techno</option>
              <option>Rock</option>
              <option>Custom</option>
            </select>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 text-sm text-gray-400">
          <span>Shortcuts:</span>
          <kbd className="px-2 py-1 bg-gray-800 rounded">Space</kbd>
          <span>Play/Pause</span>
          <kbd className="px-2 py-1 bg-gray-800 rounded">↑↓</kbd>
          <span>Select track</span>
        </div>
      </div>

      {/* Playhead animation */}
      {isPlaying && (
        <div className="mt-4 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse rounded-full"></div>
      )}
    </div>
  );
}