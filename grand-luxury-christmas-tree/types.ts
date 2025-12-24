import { Vector3, Color } from 'three';

export enum TreeState {
  FORMED = 'FORMED',
  CHAOS = 'CHAOS',
}

export interface ParticleData {
  chaosPos: Vector3;
  targetPos: Vector3;
  color: Color;
  size: number;
  speed: number;
}

export interface OrnamentData {
  id: number;
  chaosPos: Vector3;
  targetPos: Vector3;
  color: Color;
  type: 'sphere' | 'box' | 'light';
  scale: number;
  rotationSpeed: Vector3;
}

export interface PolaroidData {
  id: number;
  url: string;
  chaosPos: Vector3;
  targetPos: Vector3;
  rotation: Vector3;
}
