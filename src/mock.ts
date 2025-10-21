import type { Zone, Unit } from './types';

export const seedZones: Zone[] = [
  {
    id: 'Z-ALPHA',
    name: 'Alpha',
    risk: 'HIGH',
    color: '#b91c1c',
    polygon: { coords: [[55.6112,12.9910],[55.6100,12.9995],[55.6048,12.9960],[55.6062,12.9890]] },
    notes: 'Enemy artillery range.',
  },
  {
    id: 'Z-BRAVO',
    name: 'Bravo',
    risk: 'MED',
    color: '#b45309',
    circle: { center: [55.6067,13.0035], radiusM: 250 },
    threatType: 'UXO',                         // NEW: shown in alert text
    validUntil: Date.now() + 1000 * 60 * 60,   // NEW: valid for 1 hour from app start
    notes: 'UXO suspected.',
  },
  {
    id: 'Z-CHARLIE',
    name: 'Charlie',
    risk: 'LOW',
    color: '#047857',
    polygon: { coords: [[55.6040,13.0090],[55.6018,13.0130],[55.5995,13.0100],[55.6010,13.0060]] },
    notes: 'Steep terrain.',
  },
];

export const startUnit: Unit = { id: 'U-01', lat: 55.6072, lng: 12.9968 };

export const mockPath: [number, number][] = [
  [55.6072,12.9968],
  [55.6065,12.9989],
  [55.6055,13.0009],
  [55.6050,13.0032],
  [55.6046,13.0068],
  [55.6038,13.0105],
];
