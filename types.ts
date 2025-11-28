export interface BucketConfig {
  id: string;
  label: string;
  rTop: number; // Top radius in units
  rBottom: number; // Bottom radius in units
  maxHeight: number; // Container physical height
  color: string;
}

export interface SimulationFrame {
  time: number;
  bucketA: BucketState;
  bucketB: BucketState;
}

export interface BucketState {
  volume: number; // Liters
  height: number; // Current water level
  flowRate: number; // L/s
  radiusAtSurface: number; // Radius at current water level
}

export enum SimulationStatus {
  IDLE,
  PLAYING,
  PAUSED,
  FINISHED
}