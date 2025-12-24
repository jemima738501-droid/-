import React, { useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, POLAROID_IMAGES } from '../constants';
import { randomSpherePoint, randomConePoint } from '../utils/math';
import { TreeState } from '../types';

interface PolaroidProps {
  treeState: TreeState;
}

const PolaroidItem: React.FC<{ 
    url: string, 
    chaosPos: THREE.Vector3, 
    targetPos: THREE.Vector3, 
    treeState: TreeState,
    delay: number 
}> = ({ url, chaosPos, targetPos, treeState, delay }) => {
    const meshRef = useRef<THREE.Group>(null);
    const texture = useLoader(THREE.TextureLoader, url);
    
    // Random initial rotation
    const rot = useMemo(() => new THREE.Euler(
        Math.random() * Math.PI, 
        Math.random() * Math.PI, 
        Math.random() * Math.PI
    ), []);

    useFrame((state, delta) => {
        if (!meshRef.current) return;
        
        const isFormed = treeState === TreeState.FORMED;
        const target = isFormed ? targetPos : chaosPos;
        
        // Add individual delay feel
        const speed = isFormed ? 2 * delta : 1 * delta;
        
        meshRef.current.position.lerp(target, speed);
        
        if (isFormed) {
            // Face somewhat outwards but keep a bit of random tilt
            meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, 0, speed);
            meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, 0, speed);
            // Spin with tree
             meshRef.current.rotation.y += delta * 0.1;
        } else {
             meshRef.current.rotation.x += delta * 0.5;
             meshRef.current.rotation.y += delta * 0.5;
        }
    });

    return (
        <group ref={meshRef} position={chaosPos}>
             {/* Polaroid Frame */}
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[1.2, 1.5, 0.05]} />
                <meshStandardMaterial color="#fff" roughness={0.8} />
            </mesh>
            {/* Photo */}
            <mesh position={[0, 0.1, 0.03]}>
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial map={texture} />
            </mesh>
        </group>
    )
}

const Polaroids: React.FC<PolaroidProps> = ({ treeState }) => {
    const items = useMemo(() => {
        return POLAROID_IMAGES.map((url, i) => {
            const t = randomConePoint(CONFIG.TREE_HEIGHT, CONFIG.TREE_RADIUS * 0.8);
            // Push out to surface
            t.x *= 1.3; t.z *= 1.3;
            
            return {
                id: i,
                url,
                chaosPos: randomSpherePoint(CONFIG.CHAOS_RADIUS * 0.6),
                targetPos: t,
                delay: Math.random()
            };
        });
    }, []);

    return (
        <group>
            {items.map(item => (
                <PolaroidItem 
                    key={item.id} 
                    {...item} 
                    treeState={treeState} 
                />
            ))}
        </group>
    );
};

export default Polaroids;
