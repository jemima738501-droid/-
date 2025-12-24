import React, { useEffect, useRef, useState, useCallback } from 'react';

// Returns motion score (0-1) and centroid ({x, y} -1 to 1)
export const useMotionDetection = (videoRef: React.RefObject<HTMLVideoElement | null>) => {
  const [motionScore, setMotionScore] = useState(0);
  const [centroid, setCentroid] = useState({ x: 0, y: 0 });
  
  const lastFrameRef = useRef<Uint8ClampedArray | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const processFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState !== 4) return;

    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
      canvasRef.current.width = 64; // Low res for performance
      canvasRef.current.height = 48;
    }
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Draw current video frame low-res
    ctx.drawImage(video, 0, 0, 64, 48);
    const frameData = ctx.getImageData(0, 0, 64, 48);
    const currentData = frameData.data;

    if (lastFrameRef.current) {
      let diffScore = 0;
      let diffPixels = 0;
      let sumX = 0;
      let sumY = 0;

      // Compare pixel by pixel
      for (let i = 0; i < currentData.length; i += 4) {
        const rDiff = Math.abs(currentData[i] - lastFrameRef.current[i]);
        const gDiff = Math.abs(currentData[i+1] - lastFrameRef.current[i+1]);
        const bDiff = Math.abs(currentData[i+2] - lastFrameRef.current[i+2]);
        
        const pixelChange = (rDiff + gDiff + bDiff) / 3;
        
        if (pixelChange > 20) { // Threshold for "movement"
           diffScore += pixelChange;
           diffPixels++;
           
           // Calculate centroid
           const pixelIndex = i / 4;
           const x = pixelIndex % 64;
           const y = Math.floor(pixelIndex / 64);
           sumX += x;
           sumY += y;
        }
      }

      // Normalize score (heuristic)
      const normalizedScore = Math.min(diffPixels / (64 * 48) * 5, 1);
      setMotionScore(prev => prev * 0.8 + normalizedScore * 0.2); // Smooth it

      if (diffPixels > 0) {
         // Normalize -1 to 1
         const avgX = (sumX / diffPixels) / 64 * 2 - 1;
         const avgY = (sumY / diffPixels) / 48 * 2 - 1;
         
         // Invert X because webcam is mirrored usually
         setCentroid(prev => ({
             x: prev.x * 0.9 + (-avgX) * 0.1,
             y: prev.y * 0.9 + (-avgY) * 0.1
         }));
      }
    }

    // Store current frame
    lastFrameRef.current = new Uint8ClampedArray(currentData);
  }, [videoRef]);

  useEffect(() => {
    const interval = setInterval(processFrame, 100); // 10fps analysis
    return () => clearInterval(interval);
  }, [processFrame]);

  return { motionScore, centroid };
};