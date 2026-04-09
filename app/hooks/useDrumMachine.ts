'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

// Define drum kit types
export type DrumKitType = 'normal' | 'rock' | 'jazz' | 'metal';

// Define drum kit configurations
const DRUM_KITS: Record<DrumKitType, any> = {
  normal: {
    name: 'Normal',
    description: 'Standard drum kit with balanced sounds',
    colors: {
      kick: 'bg-gradient-to-b from-red-500 to-red-700',
      snare: 'bg-gradient-to-b from-blue-500 to-blue-700',
      hihat: 'bg-gradient-to-b from-green-500 to-green-700',
      tom1: 'bg-gradient-to-b from-purple-500 to-purple-700',
      tom2: 'bg-gradient-to-b from-pink-500 to-pink-700',
      cymbal: 'bg-gradient-to-b from-yellow-500 to-yellow-700',
      ride: 'bg-gradient-to-b from-amber-500 to-amber-700',
      cowbell: 'bg-gradient-to-b from-orange-500 to-orange-700',
      clap: 'bg-gradient-to-b from-indigo-500 to-indigo-700',
      rimshot: 'bg-gradient-to-b from-rose-500 to-rose-700'
    }
  },
  rock: {
    name: 'Rock',
    description: 'Powerful rock kit with punchy sounds',
    colors: {
      kick: 'bg-gradient-to-b from-red-600 to-red-800',
      snare: 'bg-gradient-to-b from-blue-600 to-blue-800',
      hihat: 'bg-gradient-to-b from-green-600 to-green-800',
      tom1: 'bg-gradient-to-b from-purple-600 to-purple-800',
      tom2: 'bg-gradient-to-b from-pink-600 to-pink-800',
      cymbal: 'bg-gradient-to-b from-yellow-600 to-yellow-800',
      ride: 'bg-gradient-to-b from-amber-600 to-amber-800',
      cowbell: 'bg-gradient-to-b from-orange-600 to-orange-800',
      clap: 'bg-gradient-to-b from-indigo-600 to-indigo-800',
      rimshot: 'bg-gradient-to-b from-rose-600 to-rose-800'
    }
  },
  jazz: {
    name: 'Jazz',
    description: 'Smooth jazz kit with warm, mellow sounds',
    colors: {
      kick: 'bg-gradient-to-b from-red-400 to-red-600',
      snare: 'bg-gradient-to-b from-blue-400 to-blue-600',
      hihat: 'bg-gradient-to-b from-green-400 to-green-600',
      tom1: 'bg-gradient-to-b from-purple-400 to-purple-600',
      tom2: 'bg-gradient-to-b from-pink-400 to-pink-600',
      cymbal: 'bg-gradient-to-b from-yellow-400 to-yellow-600',
      ride: 'bg-gradient-to-b from-amber-400 to-amber-600',
      cowbell: 'bg-gradient-to-b from-orange-400 to-orange-600',
      clap: 'bg-gradient-to-b from-indigo-400 to-indigo-600',
      rimshot: 'bg-gradient-to-b from-rose-400 to-rose-600'
    }
  },
  metal: {
    name: 'Metal',
    description: 'Heavy metal kit with aggressive, deep sounds',
    colors: {
      kick: 'bg-gradient-to-b from-red-700 to-red-900',
      snare: 'bg-gradient-to-b from-blue-700 to-blue-900',
      hihat: 'bg-gradient-to-b from-green-700 to-green-900',
      tom1: 'bg-gradient-to-b from-purple-700 to-purple-900',
      tom2: 'bg-gradient-to-b from-pink-700 to-pink-900',
      cymbal: 'bg-gradient-to-b from-yellow-700 to-yellow-900',
      ride: 'bg-gradient-to-b from-amber-700 to-amber-900',
      cowbell: 'bg-gradient-to-b from-orange-700 to-orange-900',
      clap: 'bg-gradient-to-b from-indigo-700 to-indigo-900',
      rimshot: 'bg-gradient-to-b from-rose-700 to-rose-900'
    }
  }
};

// Sound file extensions to try (in order of preference)
const SOUND_EXTENSIONS = ['.wav', '.mp3', '.ogg'];

export const useDrumMachine = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempo, setTempo] = useState(120);
  const [activeDrums, setActiveDrums] = useState<Record<string, boolean>>({});
  const [sequence, setSequence] = useState<boolean[][]>(
    Array(10).fill(null).map(() => Array(16).fill(false))
  );
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [drumKitType, setDrumKitType] = useState<DrumKitType>('normal');
  const [isLoadingKit, setIsLoadingKit] = useState(false);
  
  // VOLUME STATES
  const [masterVolume, setMasterVolume] = useState(0.8);
  const [drumVolumes, setDrumVolumes] = useState<Record<string, number>>({
    kick: 0.8,
    snare: 0.7,
    hihat: 0.6,
    tom1: 0.65,
    tom2: 0.65,
    cymbal: 0.5,
    ride: 0.5,
    cowbell: 0.4,
    clap: 0.6,
    rimshot: 0.5
  });

  // Audio Buffers for each drum kit
  const audioBuffersRef = useRef<Record<string, Record<string, AudioBuffer | null>>>({
    normal: {},
    rock: {},
    jazz: {},
    metal: {}
  });

  // Audio Context
  const audioContextRef = useRef<AudioContext | null>(null);
  
  // Gain Nodes for mixer
  const kickGainRef = useRef<Tone.Gain | null>(null);
  const snareGainRef = useRef<Tone.Gain | null>(null);
  const hihatGainRef = useRef<Tone.Gain | null>(null);
  const tom1GainRef = useRef<Tone.Gain | null>(null);
  const tom2GainRef = useRef<Tone.Gain | null>(null);
  const cymbalGainRef = useRef<Tone.Gain | null>(null);
  const rideGainRef = useRef<Tone.Gain | null>(null);
  const cowbellGainRef = useRef<Tone.Gain | null>(null);
  const clapGainRef = useRef<Tone.Gain | null>(null);
  const rimshotGainRef = useRef<Tone.Gain | null>(null);
  
  const sequencerRef = useRef<Tone.Sequence | null>(null);
  const masterGainRef = useRef<Tone.Gain | null>(null);

  // Drum configuration - colors now come from DRUM_KITS
  const drumConfig = [
    {
      id: 'kick',
      name: 'Kick',
      key: 'A',
      color: DRUM_KITS[drumKitType].colors.kick,
      position: 'bottom-8 left-1/2 -translate-x-1/2',
      size: 'w-32 h-32',
      note: 'C1'
    },
    {
      id: 'snare',
      name: 'Snare',
      key: 'S',
      color: DRUM_KITS[drumKitType].colors.snare,
      position: 'bottom-40 left-1/2 -translate-x-1/2',
      size: 'w-28 h-28',
      note: 'D2'
    },
    {
      id: 'hihat',
      name: 'Hi-Hat',
      key: 'D',
      color: DRUM_KITS[drumKitType].colors.hihat,
      position: 'top-12 right-32',
      size: 'w-24 h-24',
      note: 'F3'
    },
    {
      id: 'tom1',
      name: 'Tom 1',
      key: 'F',
      color: DRUM_KITS[drumKitType].colors.tom1,
      position: 'bottom-32 left-24',
      size: 'w-20 h-20',
      note: 'G3'
    },
    {
      id: 'tom2',
      name: 'Tom 2',
      key: 'G',
      color: DRUM_KITS[drumKitType].colors.tom2,
      position: 'bottom-20 right-24',
      size: 'w-20 h-20',
      note: 'A3'
    },
    {
      id: 'cymbal',
      name: 'Cymbal',
      key: 'H',
      color: DRUM_KITS[drumKitType].colors.cymbal,
      position: 'top-8 left-32',
      size: 'w-36 h-4',
      note: 'C4'
    },
    {
      id: 'ride',
      name: 'Ride',
      key: 'J',
      color: DRUM_KITS[drumKitType].colors.ride,
      position: 'top-8 right-8',
      size: 'w-32 h-4',
      note: 'D4'
    },
    {
      id: 'cowbell',
      name: 'Cowbell',
      key: 'K',
      color: DRUM_KITS[drumKitType].colors.cowbell,
      position: 'top-24 left-48',
      size: 'w-16 h-16',
      note: 'E4'
    },
    {
      id: 'clap',
      name: 'Clap',
      key: 'L',
      color: DRUM_KITS[drumKitType].colors.clap,
      position: 'bottom-48 left-1/4',
      size: 'w-22 h-22',
      note: 'F4'
    },
    {
      id: 'rimshot',
      name: 'Rimshot',
      key: ';',
      color: DRUM_KITS[drumKitType].colors.rimshot,
      position: 'bottom-48 right-1/4',
      size: 'w-20 h-20',
      note: 'G4'
    }
  ];

  // Function to load a single audio file
  const loadAudioFile = useCallback(async (kit: DrumKitType, drumId: string): Promise<AudioBuffer | null> => {
    if (!audioContextRef.current) return null;

    // Try different file extensions
    for (const ext of SOUND_EXTENSIONS) {
      const url = `/sounds/${kit}/${drumId}${ext}`;
      try {
        const response = await fetch(url);
        if (!response.ok) continue; // Try next extension
        
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
        console.log(`✅ Loaded: ${kit}/${drumId}${ext}`);
        return audioBuffer;
      } catch (error) {
        console.log(`⚠️ Failed to load ${url}: ${error}`);
        continue; // Try next extension
      }
    }
    
    // If no file found, log warning and return null
    console.warn(`❌ No audio file found for ${kit}/${drumId}`);
    return null;
  }, []);

  // Function to load all sounds for a specific drum kit
  const loadDrumKitSounds = useCallback(async (kit: DrumKitType) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    setIsLoadingKit(true);
    
    const drums = ['kick', 'snare', 'hihat', 'tom1', 'tom2', 'cymbal', 'ride', 'cowbell', 'clap', 'rimshot'];
    const promises = drums.map(drumId => loadAudioFile(kit, drumId));
    
    try {
      const results = await Promise.all(promises);
      
      // Store loaded buffers
      audioBuffersRef.current[kit] = {};
      drums.forEach((drumId, index) => {
        audioBuffersRef.current[kit][drumId] = results[index];
      });
      
      console.log(`✅ ${DRUM_KITS[kit].name} drum kit loaded`);
      setIsLoadingKit(false);
      return true;
    } catch (error) {
      console.error(`❌ Error loading ${kit} drum kit:`, error);
      setIsLoadingKit(false);
      return false;
    }
  }, [loadAudioFile]);

  // Function to change drum kit
  const changeDrumKit = useCallback(async (newKit: DrumKitType) => {
    if (isPlaying) {
      console.log('Cannot change kits while playing');
      return;
    }
    
    if (newKit === drumKitType) return;
    
    console.log(`Changing to ${newKit} drum kit...`);
    
    // Load new kit sounds if not already loaded
    if (!audioBuffersRef.current[newKit].kick) {
      const loaded = await loadDrumKitSounds(newKit);
      if (!loaded) {
        console.error(`Failed to load ${newKit} kit`);
        return;
      }
    }
    
    // Update drum kit type
    setDrumKitType(newKit);
    console.log(`🎵 Now using ${DRUM_KITS[newKit].name} drum kit`);
  }, [drumKitType, isPlaying, loadDrumKitSounds]);

  // Initialize and load default drum kit
  useEffect(() => {
    const initializeAudio = async () => {
      try {
        // Create audio context
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Create master gain for Tone.js compatibility
        masterGainRef.current = new Tone.Gain(masterVolume).toDestination();
        
        // Load default (normal) drum kit
        await loadDrumKitSounds('normal');
        
        setIsLoaded(true);
        console.log('✅ Drum Machine initialized with Normal kit');
      } catch (error) {
        console.error('Error initializing audio:', error);
      }
    };

    // Initialize on first user interaction
    const handleFirstInteraction = () => {
      console.log('Initializing audio on first interaction');
      initializeAudio();
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [loadDrumKitSounds]);

  // Preload other drum kits in background
  useEffect(() => {
    if (isLoaded) {
      const preloadOtherKits = async () => {
        const kits: DrumKitType[] = ['rock', 'jazz', 'metal'];
        for (const kit of kits) {
          if (!audioBuffersRef.current[kit].kick) {
            console.log(`Preloading ${kit} drum kit...`);
            await loadDrumKitSounds(kit);
          }
        }
      };
      preloadOtherKits();
    }
  }, [isLoaded, loadDrumKitSounds]);

  // Update individual drum volume
  const updateDrumVolume = useCallback((drumId: string, volume: number) => {
    setDrumVolumes(prev => ({ ...prev, [drumId]: volume }));

    const refMap: Record<string, React.MutableRefObject<Tone.Gain | null>> = {
      kick: kickGainRef,
      snare: snareGainRef,
      hihat: hihatGainRef,
      tom1: tom1GainRef,
      tom2: tom2GainRef,
      cymbal: cymbalGainRef,
      ride: rideGainRef,
      cowbell: cowbellGainRef,
      clap: clapGainRef,
      rimshot: rimshotGainRef
    };

    const gainRef = refMap[drumId];
    if (gainRef?.current) {
      gainRef.current.gain.rampTo(volume, 0.05);
    }
  }, []);

  // Update Master Volume
  const updateMasterVolume = useCallback((volume: number) => {
    setMasterVolume(volume);
    if (masterGainRef.current) {
      masterGainRef.current.gain.rampTo(volume, 0.05);
    }
  }, []);

  // Play drum using audio files
  const playDrum = useCallback((drumId: string) => {
    if (!isLoaded || !audioContextRef.current || isLoadingKit) return;

    setActiveDrums(prev => ({ ...prev, [drumId]: true }));
    
    setTimeout(() => {
      setActiveDrums(prev => ({ ...prev, [drumId]: false }));
    }, 150);

    try {
      const audioBuffer = audioBuffersRef.current[drumKitType][drumId];
      if (!audioBuffer) {
        console.warn(`No audio buffer for ${drumId} in ${drumKitType} kit`);
        return;
      }

      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      
      // Create gain node for volume control
      const gainNode = audioContextRef.current.createGain();
      
      // Apply individual drum volume and master volume
      const drumVolume = drumVolumes[drumId];
      const effectiveVolume = drumVolume * masterVolume;
      gainNode.gain.value = effectiveVolume;
      
      // Connect source -> gain -> destination
      source.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      // Play the sound
      source.start(0);
      
      // Clean up
      source.onended = () => {
        source.disconnect();
        gainNode.disconnect();
      };
      
    } catch (error) {
      console.error(`Error playing ${drumId}:`, error);
    }
  }, [isLoaded, drumKitType, drumVolumes, masterVolume, isLoadingKit]);

  // Play a specific step in the sequence
  const playStep = useCallback((stepIndex: number) => {
    sequence.forEach((track, trackIndex) => {
      if (track[stepIndex]) {
        const drumId = drumConfig[trackIndex]?.id;
        if (drumId) {
          playDrum(drumId);
        }
      }
    });
  }, [sequence, playDrum, drumConfig]);

  // Toggle a step on/off
  const toggleStep = useCallback((trackIndex: number, stepIndex: number) => {
    setSequence(prev => {
      const newSequence = [...prev];
      newSequence[trackIndex] = [...newSequence[trackIndex]];
      const newValue = !newSequence[trackIndex][stepIndex];
      newSequence[trackIndex][stepIndex] = newValue;
      
      // Play the drum sound immediately when step is turned ON
      if (newValue && isLoaded) {
        const drumId = drumConfig[trackIndex]?.id;
        if (drumId) {
          setTimeout(() => playDrum(drumId), 50);
        }
      }
      
      return newSequence;
    });
  }, [isLoaded, playDrum, drumConfig]);

  // Clear all steps
  const clearSequence = useCallback(() => {
    setSequence(Array(10).fill(null).map(() => Array(16).fill(false)));
  }, []);

  // Generate random pattern
  const generateRandomPattern = useCallback(() => {
    const newSequence = Array(10).fill(null).map(() => 
      Array(16).fill(null).map(() => Math.random() > 0.7)
    );
    setSequence(newSequence);
  }, []);

  // Start sequencer
  const startSequencer = useCallback(async () => {
    try {
      await Tone.start();
      
      if (sequencerRef.current) {
        sequencerRef.current.stop();
        sequencerRef.current.dispose();
      }
      
      sequencerRef.current = new Tone.Sequence((time, step) => {
        setCurrentStep(step);
        playStep(step);
        
        const stepDuration = Tone.Time('16n').toSeconds();
        Tone.Draw.schedule(() => {
          setCurrentStep(-1);
        }, time + stepDuration * 0.8);
        
      }, Array.from({length: 16}, (_, i) => i), '16n');
      
      Tone.Transport.bpm.value = tempo;
      Tone.Transport.start();
      sequencerRef.current.start(0);
      setIsPlaying(true);
      
      console.log(`Sequencer started at ${tempo} BPM with ${drumKitType} kit`);
      
    } catch (error) {
      console.error('Error starting sequencer:', error);
    }
  }, [tempo, playStep, drumKitType]);

  // Stop sequencer
  const stopSequencer = useCallback(() => {
    Tone.Transport.stop();
    if (sequencerRef.current) {
      sequencerRef.current.stop();
    }
    setCurrentStep(-1);
    setIsPlaying(false);
  }, []);

  return {
    isLoaded,
    isPlaying,
    tempo,
    setTempo,
    activeDrums,
    playDrum,
    drumConfig,
    drumKitType,
    changeDrumKit,
    isLoadingKit,
    sequence,
    currentStep,
    toggleStep,
    startSequencer,
    stopSequencer,
    clearSequence,
    generateRandomPattern,
    masterVolume,
    drumVolumes,
    updateDrumVolume,
    updateMasterVolume
  };
};