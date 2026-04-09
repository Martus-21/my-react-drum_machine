'use client';

import { DrumKitType } from '../hooks/useDrumMachine';

interface DrumKitSelectorProps {
  currentKit: DrumKitType;
  onKitChange: (kit: DrumKitType) => void;
  isPlaying: boolean;
}

const KIT_CONFIGS = [
  {
    id: 'normal' as DrumKitType,
    name: 'Normal',
    description: 'Standard balanced drum sounds',
    icon: '🥁',
    color: 'from-cyan-500 to-blue-500',
    borderColor: 'border-cyan-500/30',
    bgColor: 'bg-cyan-500/10'
  },
  {
    id: 'rock' as DrumKitType,
    name: 'Rock',
    description: 'Punchy, powerful rock sounds',
    icon: '🎸',
    color: 'from-red-500 to-orange-500',
    borderColor: 'border-red-500/30',
    bgColor: 'bg-red-500/10'
  },
  {
    id: 'jazz' as DrumKitType,
    name: 'Jazz',
    description: 'Smooth, warm jazz sounds',
    icon: '🎷',
    color: 'from-purple-500 to-pink-500',
    borderColor: 'border-purple-500/30',
    bgColor: 'bg-purple-500/10'
  },
  {
    id: 'metal' as DrumKitType,
    name: 'Metal',
    description: 'Heavy, aggressive metal sounds',
    icon: '🤘',
    color: 'from-gray-700 to-black',
    borderColor: 'border-gray-600/50',
    bgColor: 'bg-gray-800/50'
  }
];

export default function DrumKitSelector({ currentKit, onKitChange, isPlaying }: DrumKitSelectorProps) {
  return (
    <div className="bg-gradient-to-b from-gray-900 to-black rounded-xl md:rounded-2xl p-4 md:p-6 border border-gray-700/50">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg md:text-xl font-bold flex items-center">
          <span className="mr-2">🎛️</span>
          Drum Kit Selector
        </h2>
        <div className={`px-3 py-1 rounded-full text-xs ${isPlaying ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-gray-800 text-gray-400'}`}>
          {isPlaying ? 'Playing' : 'Stopped'}
        </div>
      </div>
      
      <p className="text-gray-400 text-sm mb-6">
        Select a drum kit to change the sound characteristics. Each kit is optimized for different music styles.
      </p>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {KIT_CONFIGS.map((kit) => {
          const isActive = currentKit === kit.id;
          
          return (
            <button
              key={kit.id}
              onClick={() => onKitChange(kit.id)}
              disabled={isPlaying}
              className={`
                relative p-3 md:p-4 rounded-xl transition-all duration-300
                ${isActive 
                  ? `bg-gradient-to-br ${kit.color} border-2 ${kit.borderColor} transform scale-[1.02] shadow-xl` 
                  : `bg-gray-800/50 border border-gray-700/50 hover:bg-gray-700/50 hover:border-gray-600/50 ${isPlaying ? 'opacity-70 cursor-not-allowed' : ''}`
                }
                flex flex-col items-center justify-center text-center
                group
              `}
            >
              {/* Active indicator */}
              {isActive && (
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                </div>
              )}
              
              {/* Icon */}
              <div className={`text-2xl md:text-3xl mb-2 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                {kit.icon}
              </div>
              
              {/* Kit name */}
              <div className={`font-semibold text-sm md:text-base mb-1 ${isActive ? 'text-white' : 'text-gray-300'}`}>
                {kit.name}
              </div>
              
              {/* Description */}
              <div className={`text-xs ${isActive ? 'text-white/90' : 'text-gray-400'}`}>
                {kit.description}
              </div>
              
              {/* Playing indicator */}
              {isPlaying && isActive && (
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl flex items-center justify-center">
                  <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse"></div>
                    <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse delay-75"></div>
                    <div className="w-1 h-1 bg-green-400 rounded-full animate-pulse delay-150"></div>
                  </div>
                </div>
              )}
              
              {/* Load indicator */}
              {isPlaying && !isActive && (
                <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-gray-300">Stop sequencer to switch</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
      
      {/* Kit Info */}
      <div className="mt-6 pt-4 border-t border-gray-800/50">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-gray-300">
              Current Kit: <span className="capitalize">{currentKit}</span>
            </div>
            <div className="text-xs text-gray-500">
              {currentKit === 'normal' && 'Standard balanced drum sounds for all-around use'}
              {currentKit === 'rock' && 'Punchy, tight sounds with emphasis on attack and power'}
              {currentKit === 'jazz' && 'Warm, resonant sounds with longer sustain and decay'}
              {currentKit === 'metal' && 'Aggressive, heavy sounds with fast attack and punch'}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${currentKit === 'normal' ? 'bg-gradient-to-r from-cyan-400 to-blue-500' : 
              currentKit === 'rock' ? 'bg-gradient-to-r from-red-400 to-orange-500' :
              currentKit === 'jazz' ? 'bg-gradient-to-r from-purple-400 to-pink-500' :
              'bg-gradient-to-r from-gray-600 to-black'}`}>
            </div>
            <span className="text-xs text-gray-400">Active</span>
          </div>
        </div>
      </div>
      
      {/* Keyboard Shortcuts */}
      <div className="mt-4 pt-4 border-t border-gray-800/50">
        <div className="flex items-center space-x-4">
          <div className="text-xs text-gray-400">Switch kits while stopped</div>
          <div className="flex space-x-1">
            {KIT_CONFIGS.map((kit, index) => (
              <kbd key={kit.id} className="px-2 py-1 bg-gray-800 rounded text-xs">
                {index + 1}
              </kbd>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}