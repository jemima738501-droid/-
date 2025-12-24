import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Environment, PerspectiveCamera, OrbitControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { TreeState } from '../types';
import Foliage from './Foliage';
import Ornaments from './Ornaments';
import Polaroids from './Polaroids';
import { CONFIG } from '../constants';

interface SceneProps {
  treeState: TreeState;
  cameraOffset: { x: number, y: number };
}

const Scene: React.FC<SceneProps> = ({ treeState, cameraOffset }) => {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  
  // Dynamic camera movement based on gesture input
  useFrame((state, delta) => {
     if (cameraRef.current) {
        // Smoothly interpolate camera position based on offset from hand gesture
        // Base position
        const targetX = cameraOffset.x * 10; // Pan range
        const targetY = CONFIG.CAMERA_Y + (cameraOffset.y * 5); // Tilt range
        
        cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, targetX, delta * 2);
        cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, targetY, delta * 2);
        cameraRef.current.lookAt(0, 0, 0);
     }
  });

  return (
    <>
      <PerspectiveCamera 
        makeDefault 
        ref={cameraRef}
        position={[0, CONFIG.CAMERA_Y, CONFIG.CAMERA_Z]} 
        fov={50}
      />
      
      {/* Lighting & Environment */}
      <Environment preset="lobby" />
      <ambientLight intensity={0.2} />
      <spotLight 
        position={[10, 20, 10]} 
        intensity={2} 
        penumbra={1} 
        castShadow 
        color="#fff5cc"
      />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#00ff00" distance={20} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* 3D Content */}
      <group position={[0, 0, 0]}>
         <Foliage treeState={treeState} />
         <Ornaments treeState={treeState} />
         <React.Suspense fallback={null}>
            <Polaroids treeState={treeState} />
         </React.Suspense>
      </group>

      {/* Floor reflection for luxury feel */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -CONFIG.TREE_HEIGHT/2 - 1, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial 
            color="#001a0f" 
            roughness={0.1} 
            metalness={0.8} 
        />
      </mesh>

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.5} />
      </EffectComposer>
      
      {/* Fallback orbit controls if gesture is weird, but we limit them */}
      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 2}
      />
    </>
  );
};

export default Scene;
