'use client';

import { useState, useEffect } from 'react';
import EnhancedStepSequencer from './components/Sequencer/EnhancedStepSequencer';
import InteractiveDrumKit from './components/DrumKit/InteractiveDrumKit';
import ControlsPanel from './components/Controls/ControlsPanel';
import { useDrumMachine, DrumKitType } from './hooks/useDrumMachine';
import DrumKitSelector from './components/Controls/DrumKitSelector';

export default function Home() {
  // Destructure ALL values from the hook, including the volume ones
  const {
    isLoaded,
    isPlaying,
    tempo,
    setTempo,
    activeDrums,
    playDrum,
    drumConfig,
    drumKitType,
    changeDrumKit,
    sequence,
    currentStep,
    toggleStep,
    startSequencer,
    stopSequencer,
    clearSequence,
    generateRandomPattern,
    // VOLUME STATE FROM HOOK
    masterVolume,
    drumVolumes,
    updateDrumVolume,
    updateMasterVolume
  } = useDrumMachine();
  
  // ADDED: State to track muted drums - Updated for 10 drums
  const [mutedDrums, setMutedDrums] = useState<Record<string, boolean>>({
    kick: false,
    snare: false,
    hihat: false,
    tom1: false,
    tom2: false,
    cymbal: false,
    ride: false,
    cowbell: false,
    clap: false,
    rimshot: false,
  });

  // Reset all volumes - Now updates the Hook directly
  const resetAllVolumes = () => {
    const resetVal = 0.75;
    updateMasterVolume(resetVal);
    
    // Update individual drums
    Object.keys(drumVolumes).forEach((drum) => {
      updateDrumVolume(drum, resetVal);
    });

    // Also unmute all drums when resetting
    setMutedDrums({
      kick: false,
      snare: false,
      hihat: false,
      tom1: false,
      tom2: false,
      cymbal: false,
      ride: false,
      cowbell: false,
      clap: false,
      rimshot: false,
    });
  };

  // Calculate effective volume for display (Visual only)
  const getEffectiveVolume = (drumId: string) => {
    const drumVolume = drumVolumes[drumId as keyof typeof drumVolumes];
    const isMuted = mutedDrums[drumId];
    
    // If muted, effective volume is 0
    if (isMuted) return 0;
    
    return Math.round(drumVolume * masterVolume * 100);
  };

  // Keyboard shortcuts for kit selection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Number keys 1-4 for kit selection
      if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        const kits: DrumKitType[] = ['normal', 'rock', 'jazz', 'metal'];
        const kitIndex = parseInt(e.key) - 1;
        if (kitIndex < kits.length) {
          changeDrumKit(kits[kitIndex]);
        }
        return;
      }
      
      // Space for play/pause - FIXED: prevent default to stop space from triggering kick
      if (e.code === 'Space') {
        e.preventDefault(); // This prevents space from triggering the kick
        if (isPlaying) {
          stopSequencer();
        } else {
          startSequencer();
        }
        return;
      }
      
      // Original drum key shortcuts (will still work but space won't trigger kick)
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
      };
      
      const drumId = keyMap[e.key.toLowerCase()];
      if (drumId) {
        e.preventDefault();
        if (!mutedDrums[drumId]) {
          playDrum(drumId);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDrumKit, isPlaying, startSequencer, stopSequencer, playDrum, mutedDrums]);

  // Toggle mute for a specific drum
  const toggleMute = (drumId: string) => {
    setMutedDrums(prev => ({
      ...prev,
      [drumId]: !prev[drumId]
    }));
  };

  // Play drum with mute check
  const playDrumWithMute = (drumId: string) => {
    if (!mutedDrums[drumId]) {
      playDrum(drumId);
    }
  };

  // Create dynamic drum config with colors from the actual drumConfig
  const drumConfigWithColors = drumConfig.map(drum => {
    return {
      id: drum.id,
      name: drum.name,
      color: drum.color, // This is already dynamic from the hook based on drum kit
      colorValue: '#666666' // Simplified for now
    };
  });

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-950 to-black text-white p-4 md:p-6">
      {/* Header */}
      <header className="mb-6 md:mb-8 text-center">
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
          AI DRUM MACHINE
        </h1>
        <p className="text-gray-400 text-sm md:text-base">
          Create beats with AI • Play live drums • Generate unique patterns
        </p>
        <div className="mt-3 md:mt-4 flex flex-wrap justify-center gap-2">
          <div className="px-2 md:px-3 py-1 bg-gray-800/50 rounded-full text-xs md:text-sm">
            {isLoaded ? '🎵 Audio Ready' : '⏳ Loading Audio...'}
          </div>
          <div className="px-2 md:px-3 py-1 bg-gray-800/50 rounded-full text-xs md:text-sm">
            🔊 Master: {Math.round(masterVolume * 100)}%
          </div>
          <div className="px-2 md:px-3 py-1 bg-gray-800/50 rounded-full text-xs md:text-sm">
            🎶 {tempo} BPM
          </div>
          <div className="px-2 md:px-3 py-1 bg-gray-800/50 rounded-full text-xs md:text-sm">
            🥁 {drumKitType.charAt(0).toUpperCase() + drumKitType.slice(1)} Kit
          </div>
          {/* ADDED: Mute status indicator */}
          <div className="px-2 md:px-3 py-1 bg-gray-800/50 rounded-full text-xs md:text-sm">
            {Object.values(mutedDrums).filter(Boolean).length > 0 
              ? `🔇 ${Object.values(mutedDrums).filter(Boolean).length} Muted` 
              : '🔊 All Unmuted'}
          </div>
        </div>
      </header>

      {/* Main Content - 2 Columns */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Left Column: Drum Kit + Quick Play + Mixer */}
        <div className="space-y-4 md:space-y-6">
          {/* Drum Kit */}
          <InteractiveDrumKit 
            playDrum={playDrum}
            activeDrums={activeDrums}
            drumConfig={drumConfig}
          />
          
          {/* Quick Play Panel */}
          <div className="bg-gradient-to-b from-gray-900 to-black rounded-xl md:rounded-2xl p-4 md:p-6 border border-gray-700/50">
            <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4 flex items-center">
              <span className="mr-2">🎮</span> Quick Play
            </h3>
            <p className="text-gray-400 text-sm md:text-base mb-3 md:mb-4">
              Click drums or use keyboard shortcuts
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 md:gap-3">
              {drumConfig.map((drum) => (
                <button
                  key={drum.id}
                  onClick={() => playDrumWithMute(drum.id)}
                  className={`py-2 md:py-3 px-2 rounded-lg transition-all duration-200 flex flex-col items-center justify-center text-xs md:text-sm ${
                    activeDrums[drum.id]
                      ? 'bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30'
                      : 'bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700/30'
                  } ${mutedDrums[drum.id] ? 'opacity-50 grayscale' : ''}`}
                  disabled={mutedDrums[drum.id]}
                >
                  <span className="font-semibold capitalize">{drum.name}</span>
                  <span className="text-gray-300 mt-1">({drum.key})</span>
                  {mutedDrums[drum.id] && (
                    <span className="mt-1 text-xs text-red-400">MUTED</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* MIXER */}
          <div className="bg-gradient-to-b from-gray-900 to-black rounded-xl md:rounded-2xl p-4 md:p-6 border border-gray-700/50">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <h2 className="text-lg md:text-xl font-bold flex items-center">
                <span className="mr-2">🎚️</span> Mixer
              </h2>
              <span className="text-xs md:text-sm text-gray-400">Drag knobs vertically</span>
            </div>
            
            {/* Master Volume */}
            <div className="mb-6 md:mb-8">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center mr-3">
                    <span className="text-sm md:text-base font-bold">M</span>
                  </div>
                  <div>
                    <div className="text-sm md:text-base font-semibold">Master Volume</div>
                    <div className="text-xs text-gray-400">Controls all drums</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg md:text-xl font-bold">{Math.round(masterVolume * 100)}%</div>
                  <div className="text-xs text-gray-400">Effective</div>
                </div>
              </div>
              
              {/* Horizontal Master Volume Slider */}
              <div className="relative pt-1">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={masterVolume}
                  onChange={(e) => updateMasterVolume(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-r [&::-webkit-slider-thumb]:from-cyan-400 [&::-webkit-slider-thumb]:to-purple-500"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>

            {/* Drum Volumes - VERTICAL KNOBS */}
            <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-10 gap-4">
              {drumConfigWithColors.map((drum) => {
                const drumVolume = drumVolumes[drum.id as keyof typeof drumVolumes];
                const effectiveVolume = getEffectiveVolume(drum.id);
                const isMuted = mutedDrums[drum.id];
                const knobHeight = 200; // Restored to original height for better dragging
                const thumbPosition = (drumVolume/2) * knobHeight;

                return (
                  <div key={drum.id} className="flex flex-col items-center">
                    {/* Drum Label */}
                    <div className="mb-3 text-center">
                      <div className={`w-10 h-10 rounded-full ${drum.color} mx-auto mb-2 flex items-center justify-center ${isMuted ? 'opacity-50 grayscale' : ''}`}>
                        <span className="text-sm font-bold text-white">
                          {drum.name.charAt(0)}
                        </span>
                        {isMuted && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                            <span className="text-xs">✕</span>
                          </div>
                        )}
                      </div>
                      <div className={`text-xs md:text-sm font-medium ${isMuted ? 'text-gray-500' : 'text-gray-300'}`}>
                        {drum.name}
                        {isMuted && <span className="ml-1 text-red-400">(MUTED)</span>}
                      </div>
                    </div>

                    {/* Vertical Knob Container */}
                    <div className="relative flex flex-col items-center h-60">
                      {/* Volume Track */}
                      <div className={`relative w-2 h-32 rounded-full overflow-hidden mb-2 ${isMuted ? 'bg-gray-900' : 'bg-gray-800'}`}>
                        <div 
                          className={`absolute bottom-0 left-0 right-0 rounded-full ${isMuted ? 'bg-gray-700' : drum.color}`}
                          style={{ height: `${isMuted ? '0%' : `${drumVolume * 100}%`}` }}
                        ></div>
                        
                        {/* Knob Thumb */}
                        <div 
                          className={`absolute left-1/2 transform -translate-x-1/2 w-6 h-6 rounded-full border-2 shadow-lg cursor-pointer ${isMuted ? 'bg-gradient-to-b from-gray-600 to-gray-700 border-gray-800' : 'bg-gradient-to-b from-gray-200 to-gray-300 border-gray-800'}`}
                          style={{ bottom: `${thumbPosition}px` }}
                          onMouseDown={(e) => {
                            if (isMuted) return; // Don't allow volume adjustment when muted
                            
                            const container = e.currentTarget.parentElement?.parentElement;
                            if (!container) return;
                            
                            const startY = e.clientY;
                            const startVolume = drumVolume;
                            
                            const onMouseMove = (moveEvent: MouseEvent) => {
                              const deltaY = startY - moveEvent.clientY;
                              const deltaVolume = deltaY / knobHeight;
                              let newVolume = startVolume + deltaVolume;
                              newVolume = Math.max(0, Math.min(1, newVolume));
                              // Calls the HOOK's update function
                              updateDrumVolume(drum.id, newVolume);
                            };
                            
                            const onMouseUp = () => {
                              document.removeEventListener('mousemove', onMouseMove);
                              document.removeEventListener('mouseup', onMouseUp);
                            };
                            
                            document.addEventListener('mousemove', onMouseMove);
                            document.addEventListener('mouseup', onMouseUp);
                          }}
                        >
                          <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-2 ${isMuted ? 'bg-gray-800' : 'bg-gray-800'}`}></div>
                        </div>
                      </div>

                      {/* Volume Display */}
                      <div className="text-center mt-2">
                        <div className={`text-xs ${isMuted ? 'text-gray-600' : 'text-gray-400'}`}>
                          Drum: {Math.round(drumVolume * 100)}%
                        </div>
                        <div className={`text-sm font-semibold ${isMuted ? 'text-red-400' : ''}`}>
                          Eff: {effectiveVolume}%
                          {isMuted && ' (MUTED)'}
                        </div>
                      </div>

                      {/* Test Button */}
                      <button
                        onClick={() => playDrumWithMute(drum.id)}
                        className={`mt-2 px-3 py-1 text-xs rounded transition-colors ${isMuted 
                          ? 'bg-gray-900 text-gray-500 cursor-not-allowed border border-gray-800' 
                          : 'bg-gray-800 hover:bg-gray-700 border border-gray-700/50'
                        }`}
                        disabled={isMuted}
                      >
                        {isMuted ? 'MUTED' : 'Test'}
                      </button>

                      {/* ADDED: Mute Button */}
                      <button
                        onClick={() => toggleMute(drum.id)}
                        className={`mt-2 px-3 py-1 text-xs rounded transition-colors flex items-center justify-center w-full ${
                          isMuted 
                            ? 'bg-red-900/30 hover:bg-red-800/40 border border-red-700/50 text-red-300' 
                            : 'bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700/50 text-gray-300'
                        }`}
                      >
                        <span className="mr-1">{isMuted ? '🔇' : '🔊'}</span>
                        {isMuted ? 'Unmute' : 'Mute'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reset Button */}
            <div className="mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-800/50">
              <button
                onClick={resetAllVolumes}
                className="w-full py-2 md:py-3 text-sm bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 rounded-lg transition-all border border-gray-700/50 flex items-center justify-center"
              >
                <span className="mr-2">🔄</span>
                Reset All Volumes & Unmute
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Sequencer & Controls & Drum Kit Selector */}
        <div className="space-y-4 md:space-y-6">
          <EnhancedStepSequencer
            tempo={tempo}
            onTempoChange={setTempo}
            isPlaying={isPlaying}
            onPlay={startSequencer}
            onStop={stopSequencer}
            sequence={sequence}
            currentStep={currentStep}
            onToggleStep={toggleStep}
            drumConfig={drumConfig}
            onClear={clearSequence}
            onGenerateRandom={generateRandomPattern}
            volume={masterVolume}
            onVolumeChange={updateMasterVolume}
          />
          
          {/* MOVED: Drum Kit Selector here - below the sequencer */}
          <DrumKitSelector
            currentKit={drumKitType}
            onKitChange={changeDrumKit}
            isPlaying={isPlaying}
          />
          
          <ControlsPanel
            isPlaying={isPlaying}
            onPlay={startSequencer}
            onStop={stopSequencer}
            onGenerate={generateRandomPattern}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-800/50 text-center text-xs md:text-sm text-gray-500">
        <p>AI Drum Machine • Made with Tone.js & Next.js • Press keys A,S,D,F,G,H,J,K,L,; to play • Press SPACE to play/pause</p>
        <p className="mt-1 text-gray-600">Drag knobs vertically to adjust volume • Click mute buttons to silence individual drums • Press 1-4 to switch drum kits</p>
      </footer>

      {/* Custom CSS for better dragging */}
      <style jsx global>{`
        /* Gradient animation */
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% auto;
          animation: gradient 3s ease-in-out infinite;
        }
        
        /* Selection none for better dragging */
        .no-select {
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          -khtml-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
        }
        
        /* Custom range slider styling */
        input[type="range"] {
          -webkit-appearance: none;
          background: transparent;
        }
        
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 24px;
          width: 24px;
          border-radius: 50%;
          background: linear-gradient(to right, #22d3ee, #a855f7);
          cursor: pointer;
          margin-top: -8px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
          border: 2px solid #1f2937;
        }
        
        input[type="range"]::-moz-range-thumb {
          height: 24px;
          width: 24px;
          border-radius: 50%;
          background: linear-gradient(to right, #22d3ee, #a855f7);
          cursor: pointer;
          border: 2px solid #1f2937;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
        }
        
        input[type="range"]::-webkit-slider-track {
          height: 8px;
          background: #374151;
          border-radius: 4px;
        }
        
        input[type="range"]::-moz-range-track {
          height: 8px;
          background: #374151;
          border-radius: 4px;
        }
      `}</style>
    </main>
  );
}