export type RiskLevel = 'HIGH' | 'MED' | 'LOW';

export type Zone = {
  id: string;
  name: string;
  risk: RiskLevel;
  color: string;
  polygon?: { coords: [number, number][] };
  circle?: { center: [number, number]; radiusM: number };
  threatType?: string;        // NEW e.g., 'UXO', 'Artillery', 'Hostile Activity'
  validUntil?: number;        // NEW epoch ms – after this, no alerts
  notes?: string;
};

export type AlertItem = {
  id: string; time: string; level: RiskLevel;
  title: string; detail: string; zoneId?: string; acknowledged: boolean;
};

export type Unit = { id: string; lat: number; lng: number; };
