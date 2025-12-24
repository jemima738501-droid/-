import React, { useState, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import Webcam from 'react-webcam';
import Scene from './components/Scene';
import { TreeState } from './types';
import { useMotionDetection } from './hooks/useMotionDetection';
import { COLORS } from './constants';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.FORMED);
  const [debugMode, setDebugMode] = useState(false);
  const webcamRef = useRef<Webcam>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  
  // Custom hook extracts motion data from webcam feed
  const { motionScore, centroid } = useMotionDetection(videoRef);

  // Core Logic: Motion Threshold triggers Unleash
  useEffect(() => {
    if (debugMode) return;

    // If lots of movement (waving hands) -> CHAOS
    // If still (prayer/closed) -> FORMED
    const THRESHOLD = 0.15;
    
    if (motionScore > THRESHOLD) {
        if (treeState !== TreeState.CHAOS) setTreeState(TreeState.CHAOS);
    } else {
        // Debounce slightly to prevent flickering
        if (treeState !== TreeState.FORMED && motionScore < THRESHOLD * 0.5) {
            setTreeState(TreeState.FORMED);
        }
    }
  }, [motionScore, treeState, debugMode]);

  // Hook up the video ref once webcam is ready
  const handleUserMedia = () => {
    if (webcamRef.current && webcamRef.current.video) {
        videoRef.current = webcamRef.current.video;
    }
  };

  return (
    <div className="relative w-full h-full bg-[#05100a]">
      {/* 3D Canvas */}
      <Canvas shadows dpr={[1, 2]}>
        <Scene treeState={treeState} cameraOffset={centroid} />
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-8 z-10">
        
        {/* Header */}
        <div className="flex justify-between items-start">
            <div className="text-center md:text-left">
                <h1 className="font-luxury text-4xl md:text-6xl text-[#FFD700] drop-shadow-lg tracking-widest">
                    GRAND LUXURY
                </h1>
                <h2 className="font-serif-text text-xl md:text-2xl text-white/90 italic mt-2 tracking-wide">
                    The Interactive Christmas Collection
                </h2>
            </div>

            {/* Webcam Preview & Indicator */}
            <div className="pointer-events-auto bg-black/50 p-2 border border-[#FFD700]/30 rounded-lg backdrop-blur-sm flex flex-col items-center">
                 <div className="relative w-32 h-24 bg-black rounded overflow-hidden mb-2">
                    <Webcam
                        ref={webcamRef}
                        onUserMedia={handleUserMedia}
                        mirrored
                        audio={false}
                        screenshotFormat="image/jpeg"
                        videoConstraints={{ width: 200, height: 150, facingMode: "user" }}
                        className="absolute w-full h-full object-cover opacity-80"
                    />
                    {/* Visualizer for Motion */}
                    <div 
                        className="absolute bottom-0 left-0 h-1 bg-[#FFD700] transition-all duration-100" 
                        style={{ width: `${Math.min(motionScore * 300, 100)}%` }}
                    />
                 </div>
                 <div className="text-[10px] text-[#FFD700] font-mono uppercase tracking-wider text-center">
                    {treeState === TreeState.CHAOS ? '>> UNLEASHED <<' : '>> FORMED <<'}
                 </div>
                 <div className="text-[9px] text-gray-400 mt-1 text-center max-w-[120px]">
                    Wave hands to Unleash.<br/>Stay still to Form.
                 </div>
            </div>
        </div>

        {/* Footer / Debug Toggle */}
        <div className="flex justify-between items-end">
            <div className="pointer-events-auto">
                <button 
                    onClick={() => setDebugMode(!debugMode)}
                    className="text-[10px] text-white/30 hover:text-white/80 transition-colors uppercase tracking-widest border border-white/10 px-3 py-1 rounded"
                >
                    {debugMode ? 'Disable Manual' : 'Enable Manual Control'}
                </button>
            </div>
            
            {debugMode && (
                <div className="pointer-events-auto flex gap-4">
                     <button 
                        onClick={() => setTreeState(TreeState.CHAOS)}
                        className={`px-6 py-2 border border-[#FFD700] font-luxury text-sm transition-all duration-500
                        ${treeState === TreeState.CHAOS ? 'bg-[#FFD700] text-black shadow-[0_0_20px_#FFD700]' : 'text-[#FFD700] hover:bg-[#FFD700]/20'}`}
                     >
                        UNLEASH CHAOS
                     </button>
                     <button 
                        onClick={() => setTreeState(TreeState.FORMED)}
                        className={`px-6 py-2 border border-[#004225] font-luxury text-sm transition-all duration-500
                        ${treeState === TreeState.FORMED ? 'bg-[#004225] text-white shadow-[0_0_20px_#004225]' : 'text-white hover:bg-[#004225]/20'}`}
                     >
                        FORM TREE
                     </button>
                </div>
            )}
        </div>
      </div>
      
      {/* Decorative Border */}
      <div className="absolute top-4 left-4 right-4 bottom-4 border border-[#FFD700]/20 pointer-events-none z-0" />
      <div className="absolute top-5 left-5 right-5 bottom-5 border border-[#FFD700]/10 pointer-events-none z-0" />

    </div>
  );
};

export default App;
