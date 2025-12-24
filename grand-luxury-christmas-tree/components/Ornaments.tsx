import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, COLORS } from '../constants';
import { randomSpherePoint, randomConePoint } from '../utils/math';
import { TreeState, OrnamentData } from '../types';

interface OrnamentsProps {
  treeState: TreeState;
}

const Ornaments: React.FC<OrnamentsProps> = ({ treeState }) => {
  // We need separate InstancedMeshes for different geometries/materials to keep it performant but varied
  const spheresRef = useRef<THREE.InstancedMesh>(null);
  const boxesRef = useRef<THREE.InstancedMesh>(null);

  const { sphereData, boxData } = useMemo(() => {
    const sData: OrnamentData[] = [];
    const bData: OrnamentData[] = [];

    // Spheres (Ornaments)
    for (let i = 0; i < CONFIG.ORNAMENT_COUNT; i++) {
        // Place on surface of cone mostly
        const t = randomConePoint(CONFIG.TREE_HEIGHT, CONFIG.TREE_RADIUS * 0.9);
        // Push slightly outward to sit on leaves
        t.x *= 1.1; t.z *= 1.1;

        sData.push({
            id: i,
            chaosPos: randomSpherePoint(CONFIG.CHAOS_RADIUS * 0.8),
            targetPos: t,
            color: Math.random() > 0.5 ? COLORS.GOLD : COLORS.RED_VELVET,
            type: 'sphere',
            scale: 0.2 + Math.random() * 0.3,
            rotationSpeed: new THREE.Vector3(Math.random(), Math.random(), Math.random())
        });
    }

    // Boxes (Gifts) - Place at bottom of tree
    for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const rad = 2 + Math.random() * 3; // Base radius
        const t = new THREE.Vector3(Math.cos(angle) * rad, -CONFIG.TREE_HEIGHT/2 + 0.5, Math.sin(angle) * rad);
        
        bData.push({
            id: i,
            chaosPos: randomSpherePoint(CONFIG.CHAOS_RADIUS),
            targetPos: t,
            color: Math.random() > 0.5 ? COLORS.GOLD : COLORS.CHAMPAGNE,
            type: 'box',
            scale: 0.5 + Math.random() * 0.5,
            rotationSpeed: new THREE.Vector3(Math.random(), Math.random(), Math.random())
        });
    }

    return { sphereData: sData, boxData: bData };
  }, []);

  const tempObj = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
      // Initialize colors
      if (spheresRef.current) {
          sphereData.forEach((data, i) => {
              spheresRef.current!.setColorAt(i, data.color);
          });
          spheresRef.current.instanceColor!.needsUpdate = true;
      }
      if (boxesRef.current) {
          boxData.forEach((data, i) => {
              boxesRef.current!.setColorAt(i, data.color);
          });
          boxesRef.current.instanceColor!.needsUpdate = true;
      }
  }, [sphereData, boxData]);

  useFrame((state, delta) => {
    const isFormed = treeState === TreeState.FORMED;
    const lerpFactor = isFormed ? 3 * delta : 1 * delta;

    // Update Spheres
    if (spheresRef.current) {
        sphereData.forEach((data, i) => {
            const target = isFormed ? data.targetPos : data.chaosPos;
            
            // Current position is not stored in data, we read from matrix? 
            // Reading from matrix is expensive. Let's store current pos in a temp mutable object 
            // Actually, for React performance in this loop, let's just use a simulated "current" 
            // by lerping the position stored in a separate array or just re-calculating based on a global "progress"
            // But individual physics feel better.
            
            // Optimization: We will use the Object3D to track state.
            // We need to initialize the Object3D with the previous frame's matrix state if we want true physics,
            // but for simplicity and stability, we'll keep the object state in the loop.
            
            // To do this correctly in R3F without a physics engine:
            // We need a persistent reference to current positions.
            // We'll trust that we can just lerp the object3d.position.
            
            // Get current instance matrix to extract position
            spheresRef.current!.getMatrixAt(i, tempObj.matrix);
            tempObj.matrix.decompose(tempObj.position, tempObj.quaternion, tempObj.scale);

            // Lerp Position
            tempObj.position.lerp(target, lerpFactor);
            
            // Rotate
            if (!isFormed) {
                tempObj.rotation.x += data.rotationSpeed.x * delta;
                tempObj.rotation.y += data.rotationSpeed.y * delta;
            } else {
                 // Align roughly or just slow rotate
                 tempObj.rotation.y += delta * 0.5;
            }

            // Scale
            tempObj.scale.setScalar(data.scale);

            tempObj.updateMatrix();
            spheresRef.current!.setMatrixAt(i, tempObj.matrix);
        });
        spheresRef.current.instanceMatrix.needsUpdate = true;
        
        if (isFormed) spheresRef.current.rotation.y += delta * 0.1;
        else spheresRef.current.rotation.y += delta * 0.02;
    }

    // Update Boxes (Heavier, slower)
    if (boxesRef.current) {
        const boxLerp = lerpFactor * 0.8; // Slower
        boxData.forEach((data, i) => {
            const target = isFormed ? data.targetPos : data.chaosPos;
            
            boxesRef.current!.getMatrixAt(i, tempObj.matrix);
            tempObj.matrix.decompose(tempObj.position, tempObj.quaternion, tempObj.scale);

            tempObj.position.lerp(target, boxLerp);
            
            if (!isFormed) {
                tempObj.rotation.x += data.rotationSpeed.x * delta;
            } else {
                 tempObj.rotation.set(0, tempObj.rotation.y + delta * 0.1, 0); // Sit flat-ish
            }
            
            tempObj.scale.setScalar(data.scale);

            tempObj.updateMatrix();
            boxesRef.current!.setMatrixAt(i, tempObj.matrix);
        });
        boxesRef.current.instanceMatrix.needsUpdate = true;
        
        if (isFormed) boxesRef.current.rotation.y += delta * 0.1;
        else boxesRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <group>
      <instancedMesh ref={spheresRef} args={[undefined, undefined, CONFIG.ORNAMENT_COUNT]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial 
            roughness={0.1} 
            metalness={0.9} 
            envMapIntensity={1.5}
        />
      </instancedMesh>

      <instancedMesh ref={boxesRef} args={[undefined, undefined, 30]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
            roughness={0.2} 
            metalness={0.6}
            envMapIntensity={1} 
        />
      </instancedMesh>
    </group>
  );
};

export default Ornaments;