import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, COLORS } from '../constants';
import { randomSpherePoint, randomConePoint } from '../utils/math';
import { TreeState } from '../types';

interface FoliageProps {
  treeState: TreeState;
}

const Foliage: React.FC<FoliageProps> = ({ treeState }) => {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate data once
  const { positions, chaosPositions, targetPositions, colors, sizes } = useMemo(() => {
    const pos = new Float32Array(CONFIG.FOLIAGE_COUNT * 3);
    const chaos = [];
    const target = [];
    const cols = new Float32Array(CONFIG.FOLIAGE_COUNT * 3);
    const szs = new Float32Array(CONFIG.FOLIAGE_COUNT);

    for (let i = 0; i < CONFIG.FOLIAGE_COUNT; i++) {
      // Chaos: Random in large sphere
      const c = randomSpherePoint(CONFIG.CHAOS_RADIUS);
      chaos.push(c);
      
      // Target: Cone shape
      const t = randomConePoint(CONFIG.TREE_HEIGHT, CONFIG.TREE_RADIUS);
      target.push(t);

      // Start at chaos
      pos[i * 3] = c.x;
      pos[i * 3 + 1] = c.y;
      pos[i * 3 + 2] = c.z;

      // Colors: Mix of emerald and deep green, occasional gold
      const isGold = Math.random() > 0.95;
      const color = isGold ? COLORS.GOLD : (Math.random() > 0.5 ? COLORS.EMERALD : COLORS.DARK_GREEN);
      
      cols[i * 3] = color.r;
      cols[i * 3 + 1] = color.g;
      cols[i * 3 + 2] = color.b;

      szs[i] = isGold ? 0.15 : 0.1;
    }

    return {
      positions: pos,
      chaosPositions: chaos,
      targetPositions: target,
      colors: cols,
      sizes: szs
    };
  }, []);

  // Frame loop for animation
  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    const geom = pointsRef.current.geometry;
    const posAttribute = geom.attributes.position as THREE.BufferAttribute;
    const currentPositions = posAttribute.array as Float32Array;

    const isFormed = treeState === TreeState.FORMED;
    const speed = isFormed ? 2.5 * delta : 1.5 * delta; // Snap together faster than falling apart

    let activeTarget = isFormed ? targetPositions : chaosPositions;

    let needsUpdate = false;

    for (let i = 0; i < CONFIG.FOLIAGE_COUNT; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      const tx = activeTarget[i].x;
      const ty = activeTarget[i].y;
      const tz = activeTarget[i].z;

      // Add some noise/swirl if in Chaos mode
      let targetX = tx;
      let targetY = ty;
      let targetZ = tz;

      if (!isFormed) {
         // Gentle floating in chaos
         targetY += Math.sin(state.clock.elapsedTime + i) * 0.02;
      }

      // Simple Lerp
      const cx = currentPositions[ix];
      const cy = currentPositions[iy];
      const cz = currentPositions[iz];

      const dx = targetX - cx;
      const dy = targetY - cy;
      const dz = targetZ - cz;

      // Distance check to stop calculating if close enough (optimization)
      const distSq = dx*dx + dy*dy + dz*dz;
      
      if (distSq > 0.001) {
        currentPositions[ix] += dx * speed;
        currentPositions[iy] += dy * speed;
        currentPositions[iz] += dz * speed;
        needsUpdate = true;
      }
    }

    if (needsUpdate) {
      posAttribute.needsUpdate = true;
    }
    
    // Rotate the whole tree slowly when formed
    if (isFormed) {
        pointsRef.current.rotation.y += delta * 0.1;
    } else {
        // Slow rotation reset or random drift
        pointsRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default Foliage;
