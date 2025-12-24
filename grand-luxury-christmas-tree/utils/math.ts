import { Vector3, MathUtils } from 'three';
import { CONFIG } from '../constants';

export const randomSpherePoint = (radius: number): Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.sin(phi) * Math.sin(theta);
  const z = radius * Math.cos(phi);
  return new Vector3(x, y, z);
};

export const randomConePoint = (height: number, radius: number): Vector3 => {
  const y = Math.random() * height; // Height from bottom (0) to top (height)
  // Radius at height y. The tree tapers to 0 at the top.
  // Actually let's center the tree vertically around 0 for easier rotation
  // Let's say tree base is at -height/2, top at height/2
  
  const hNorm = y / height; // 0 to 1
  const rAtHeight = radius * (1 - hNorm);
  
  const theta = Math.random() * Math.PI * 2;
  const r = Math.sqrt(Math.random()) * rAtHeight; // Uniform distribution
  
  const x = r * Math.cos(theta);
  const z = r * Math.sin(theta);
  
  return new Vector3(x, y - height / 2, z);
};

export const lerpVector3 = (current: Vector3, target: Vector3, speed: number) => {
  current.lerp(target, speed);
};
