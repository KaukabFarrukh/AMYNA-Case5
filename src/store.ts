import { create } from 'zustand';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { distanceM, pointInPolygon, bearingDeg, cardinal } from './geo';
import type { Zone, AlertItem, Unit, RiskLevel } from './types';

type Metrics = {
  totalAlerts: number;
  acknowledged: number;
  zonesEntered: Record<string, number>; // counts by zoneId
  lastSpeakAt?: number;
};

type Store = {
  zones: Zone[];
  alerts: AlertItem[];
  unit: Unit;
  metrics: Metrics;

  setZones: (z: Zone[]) => void;
  setUnit: (u: Unit) => void;
  acknowledge: (id: string) => void;
  checkGeofences: () => void;

  copyCoords: () => Promise<void>;
};

function levelText(l: RiskLevel) {
  return l === 'HIGH' ? 'HIGH' : l === 'MED' ? 'MEDIUM' : 'LOW';
}

export const useApp = create<Store>((set, get) => ({
  zones: [],
  alerts: [],
  unit: { id: 'U-01', lat: 0, lng: 0 },
  metrics: { totalAlerts: 0, acknowledged: 0, zonesEntered: {} },

  setZones: (z) => set({ zones: z }),
  setUnit: (u) => set({ unit: u }),

  acknowledge: (id) => {
    const wasUnacked = get().alerts.find((a) => a.id === id && !a.acknowledged);
    set({
      alerts: get().alerts.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)),
      metrics: {
        ...get().metrics,
        acknowledged: get().metrics.acknowledged + (wasUnacked ? 1 : 0),
      },
    });
  },

  checkGeofences: () => {
    const { zones, unit, alerts, metrics } = get();
    const p: [number, number] = [unit.lat, unit.lng];

    zones.forEach((zone) => {
      // Skip expired zones
      if (zone.validUntil && Date.now() > zone.validUntil) return;

      // Determine relationship (inside/near)
      let inside = false;
      let near = false;

      if (zone.polygon) {
        inside = pointInPolygon(p, zone.polygon.coords);
        near = zone.polygon.coords.some((c) => distanceM(p, c) < 150);
      } else if (zone.circle) {
        const d = distanceM(p, zone.circle.center);
        inside = d <= zone.circle.radiusM;
        near = !inside && d <= zone.circle.radiusM + 150;
      }

      // Avoid spamming duplicate unacknowledged alerts for the same zone
      const exists = alerts.some((a) => a.zoneId === zone.id && !a.acknowledged);
      if (!inside && !near) return;
      if (exists) return;

      // Build alert content
      const level: RiskLevel = inside ? zone.risk : zone.risk === 'HIGH' ? 'MED' : 'LOW';
      const title = inside ? `Entering ${zone.name}` : `Approaching ${zone.name}`;
      const threatSuffix = zone.threatType ? ` Threat: ${zone.threatType}.` : '';
      let detail = inside
        ? `Unit inside ${zone.id}.${threatSuffix}`
        : `Unit near ${zone.id}.${threatSuffix}`;

      // Add a simple “navigate out” hint for circle zones when inside
      if (inside && zone.circle) {
        const away = (bearingDeg(zone.circle.center, p) + 180) % 360; // opposite direction
        const hint = ` Move ~${Math.max(100, Math.floor(zone.circle.radiusM / 2))} m ${cardinal(
          away
        )} to exit ${zone.id}.`;
        detail += hint;
      }

      const alert: AlertItem = {
        id: `${zone.id}-${Date.now()}`,
        time: new Date().toLocaleTimeString(),
        level,
        title,
        detail,
        zoneId: zone.id,
        acknowledged: false,
      };

      // Push alert + metrics
      set({
        alerts: [alert, ...get().alerts],
        metrics: {
          ...metrics,
          totalAlerts: metrics.totalAlerts + 1,
          zonesEntered: inside
            ? { ...metrics.zonesEntered, [zone.id]: (metrics.zonesEntered[zone.id] || 0) + 1 }
            : metrics.zonesEntered,
        },
      });

      // Haptics
      Haptics.notificationAsync(
        level === 'HIGH'
          ? Haptics.NotificationFeedbackType.Error
          : level === 'MED'
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Success
      );

      // Throttled TTS
      const now = Date.now();
      const last = metrics.lastSpeakAt || 0;
      if (now - last > 2500) {
        Speech.speak(`Warning. ${title}. Risk ${levelText(level)}.`, {
          rate: 0.95,
          pitch: 0.95,
        });
        set({ metrics: { ...get().metrics, lastSpeakAt: now } });
      }
    });
  },

  copyCoords: async () => {
    const { unit } = get();
    const text = `${unit.lat.toFixed(5)}, ${unit.lng.toFixed(5)}`;
    await Clipboard.setStringAsync(text);
  },
}));
