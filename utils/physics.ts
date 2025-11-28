import { BucketConfig, BucketState, SimulationFrame } from '../types';

// Constants (Units: Decimeters, Liters, Seconds)
// 1 dm = 10 cm
// 1 Liter = 1 cubic dm
// Gravity = 9.81 m/s^2 = 98.1 dm/s^2
const GRAVITY = 98.1; 
const DISCHARGE_COEFFICIENT = 0.6; 
const HOLE_AREA = 0.02; // 2 cm^2 (0.02 dm^2) for fast draining of 1L
const TIME_STEP = 0.04; // Higher temporal resolution for fast simulation

/**
 * Calculates the radius of the frustum at a specific height y.
 */
const getRadiusAtHeight = (config: BucketConfig, y: number): number => {
  const slope = (config.rTop - config.rBottom) / config.maxHeight;
  return config.rBottom + slope * y;
};

/**
 * Calculates the Volume of a frustum filled to height h.
 * Integral of Area(y) dy from 0 to h.
 * Area(y) = pi * (r_bot + slope*y)^2
 */
const getVolumeFromHeight = (config: BucketConfig, h: number): number => {
  if (h <= 0) return 0;
  const R = config.rBottom;
  const slope = (config.rTop - config.rBottom) / config.maxHeight;
  
  // V = pi * integral[(R + sy)^2 dy]
  //   = pi * integral[R^2 + 2Rsy + s^2y^2 dy]
  //   = pi * [R^2y + Rsy^2 + (s^2y^3)/3] from 0 to h
  
  return Math.PI * (
    (R * R * h) + 
    (R * slope * h * h) + 
    (slope * slope * h * h * h) / 3
  );
};

/**
 * Finds the Height of liquid needed to contain Volume v.
 */
const getHeightFromVolume = (config: BucketConfig, v: number): number => {
  if (v <= 0) return 0;
  
  let low = 0;
  let high = config.maxHeight * 1.2; // Safety margin
  let mid = 0;
  
  // Binary search for height
  for (let i = 0; i < 25; i++) {
    mid = (low + high) / 2;
    const estimatedV = getVolumeFromHeight(config, mid);
    if (estimatedV < v) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return mid;
};

/**
 * Pre-calculates the entire simulation timeline.
 */
export const runSimulation = (
  bucketA: BucketConfig, 
  bucketB: BucketConfig, 
  initialVolume: number
): SimulationFrame[] => {
  const frames: SimulationFrame[] = [];
  let currentTime = 0;
  
  let stateA: BucketState = {
    volume: initialVolume,
    height: getHeightFromVolume(bucketA, initialVolume),
    flowRate: 0,
    radiusAtSurface: 0
  };

  let stateB: BucketState = {
    volume: initialVolume,
    height: getHeightFromVolume(bucketB, initialVolume),
    flowRate: 0,
    radiusAtSurface: 0
  };

  // Update initial flow rates based on starting height
  const calcFlow = (h: number) => h > 0 ? DISCHARGE_COEFFICIENT * HOLE_AREA * Math.sqrt(2 * GRAVITY * h) : 0;
  
  stateA.flowRate = calcFlow(stateA.height);
  stateA.radiusAtSurface = getRadiusAtHeight(bucketA, stateA.height);
  
  stateB.flowRate = calcFlow(stateB.height);
  stateB.radiusAtSurface = getRadiusAtHeight(bucketB, stateB.height);

  // Push initial frame
  frames.push({
    time: 0,
    bucketA: { ...stateA },
    bucketB: { ...stateB }
  });

  // Simulation Loop - Run until BOTH are empty
  while ((stateA.volume > 0 || stateB.volume > 0) && currentTime < 60) {
    currentTime += TIME_STEP;

    // Evolve Bucket A
    if (stateA.volume > 0) {
      const flow = calcFlow(stateA.height);
      const volLost = flow * TIME_STEP;
      stateA.volume = Math.max(0, stateA.volume - volLost);
      stateA.height = getHeightFromVolume(bucketA, stateA.volume);
      stateA.flowRate = calcFlow(stateA.height);
      stateA.radiusAtSurface = getRadiusAtHeight(bucketA, stateA.height);
    } else {
      stateA.volume = 0;
      stateA.height = 0;
      stateA.flowRate = 0;
      stateA.radiusAtSurface = bucketA.rBottom; // default to bottom radius
    }

    // Evolve Bucket B
    if (stateB.volume > 0) {
      const flow = calcFlow(stateB.height);
      const volLost = flow * TIME_STEP;
      stateB.volume = Math.max(0, stateB.volume - volLost);
      stateB.height = getHeightFromVolume(bucketB, stateB.volume);
      stateB.flowRate = calcFlow(stateB.height);
      stateB.radiusAtSurface = getRadiusAtHeight(bucketB, stateB.height);
    } else {
      stateB.volume = 0;
      stateB.height = 0;
      stateB.flowRate = 0;
      stateB.radiusAtSurface = bucketB.rBottom;
    }

    frames.push({
      time: Number(currentTime.toFixed(2)),
      bucketA: { ...stateA },
      bucketB: { ...stateB }
    });
  }

  return frames;
};