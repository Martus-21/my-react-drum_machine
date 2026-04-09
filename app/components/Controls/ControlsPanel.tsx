// app/components/Controls/ControlsPanel.tsx
'use client';

import { Zap, Download, Share2, Settings } from 'lucide-react';

interface ControlsPanelProps {
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  onGenerate: () => void;
}

export default function ControlsPanel({
  isPlaying,
  onPlay,
  onStop,
  onGenerate
}: ControlsPanelProps) {
  return (
    <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-gray-700/50">
      <h3 className="text-xl font-bold mb-6 flex items-center">
        <Settings className="mr-2 text-cyan-400" />
        AI Generation & Export
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={onGenerate}
          className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-purple-600/20 to-purple-700/20 rounded-xl border border-purple-500/30 hover:from-purple-600/30 hover:to-purple-700/30 transition-all group"
        >
          <Zap className="w-8 h-8 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
          <span className="font-semibold">Generate</span>
          <span className="text-xs text-gray-400 mt-1">AI Beat</span>
        </button>
        
        <button
          className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-cyan-600/20 to-cyan-700/20 rounded-xl border border-cyan-500/30 hover:from-cyan-600/30 hover:to-cyan-700/30 transition-all group"
        >
          <Download className="w-8 h-8 text-cyan-400 mb-2 group-hover:scale-110 transition-transform" />
          <span className="font-semibold">Export</span>
          <span className="text-xs text-gray-400 mt-1">MIDI/WAV</span>
        </button>
        
        <button
          className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-green-600/20 to-green-700/20 rounded-xl border border-green-500/30 hover:from-green-600/30 hover:to-green-700/30 transition-all group"
        >
          <Share2 className="w-8 h-8 text-green-400 mb-2 group-hover:scale-110 transition-transform" />
          <span className="font-semibold">Share</span>
          <span className="text-xs text-gray-400 mt-1">Pattern</span>
        </button>
        
        <button
          className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-gray-700/20 to-gray-800/20 rounded-xl border border-gray-600/30 hover:from-gray-700/30 hover:to-gray-800/30 transition-all group"
        >
          <div className="w-8 h-8 mb-2 flex items-center justify-center">
            <span className="text-xl">🎵</span>
          </div>
          <span className="font-semibold">Save</span>
          <span className="text-xs text-gray-400 mt-1">Project</span>
        </button>
      </div>
      
      <div className="mt-6 pt-6 border-t border-gray-800/50">
        <p className="text-gray-400 text-sm text-center">
          Click sequencer steps to create patterns • Space to play/pause
        </p>
      </div>
    </div>
  );
}