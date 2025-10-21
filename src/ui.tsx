import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import type { AlertItem, Zone } from './types';

export const colors = {
  bg: '#0b1c16',
  panel: '#11251e',
  border: '#1e3a31',
  text: '#e5efe9',
  accent: '#9fe6d1',
  subtle: '#9fb6ad',
};

export const Panel: React.FC<React.PropsWithChildren<{ style?: ViewStyle }>> = ({ children, style }) =>
  <View style={[styles.panel, style]}>{children}</View>;

export function ZonePill({ z }: { z: Zone }) {
  return (
    <View style={[styles.pill, { borderColor: z.color }]}>
      <View style={[styles.dot, { backgroundColor: z.color }]} />
      <Text style={styles.pillText}>{z.id}</Text>
    </View>
  );
}

export function AlertRow({ a, onAck }: { a: AlertItem; onAck: () => void }) {
  const levelColor = a.level === 'HIGH' ? '#ef4444' : a.level === 'MED' ? '#f59e0b' : '#10b981';
  return (
    <View style={[styles.alertRow, { borderLeftColor: levelColor }]}>
      <Text style={styles.alertTitle}>{a.title}</Text>
      <Text style={styles.alertDetail}>{a.detail}</Text>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 8, alignItems: 'center' }}>
        {!a.acknowledged && (
          <TouchableOpacity onPress={onAck} style={styles.btn}>
            <Text style={{ color: colors.text }}>Acknowledge</Text>
          </TouchableOpacity>
        )}
        <Text style={{ color: colors.subtle }}>{a.time}</Text>
      </View>
    </View>
  );
}

/* ---- NEW: TAK-flavored UI bits ---- */

export function TopBar({
  title,
  onAlerts,
  onChat,
  onStats,
}: {
  title: string;
  onAlerts: () => void;
  onChat: () => void;
  onStats: () => void;
}) {
  return (
    <View style={styles.topBar}>
      <Text style={styles.brand}>TAK Shield</Text>
      <Text style={styles.title}>{title}</Text>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        <TouchableOpacity onPress={onAlerts}><Text style={styles.link}>Alerts →</Text></TouchableOpacity>
        <TouchableOpacity onPress={onChat}><Text style={styles.link}>AI →</Text></TouchableOpacity>
        <TouchableOpacity onPress={onStats}><Text style={styles.link}>Stats →</Text></TouchableOpacity>
      </View>
    </View>
  );
}

export function ActionBar({
  onMap,
  onLayers,
  onCenter,
}: {
  onMap: () => void;
  onLayers: () => void;
  onCenter: () => void;
}) {
  return (
    <View style={styles.actionBar}>
      <TouchableOpacity onPress={onMap} style={styles.actBtn}><Text style={styles.actTxt}>Map</Text></TouchableOpacity>
      <TouchableOpacity onPress={onLayers} style={styles.actBtn}><Text style={styles.actTxt}>Layers</Text></TouchableOpacity>
      <TouchableOpacity onPress={onCenter} style={styles.actBtn}><Text style={styles.actTxt}>Center</Text></TouchableOpacity>
    </View>
  );
}

export function Reticle() {
  return (
    <View pointerEvents="none" style={styles.reticleWrap}>
      <View style={styles.reticle} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pillText: { color: colors.text, fontWeight: '600' },
  alertRow: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#0f231c',
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    marginBottom: 10,
  },
  alertTitle: { color: colors.text, fontWeight: '700' },
  alertDetail: { color: '#cfe3dc', marginTop: 4 },
  btn: { backgroundColor: '#1e3a31', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },

  /* new */
  topBar: {
    position: 'absolute',
    top: 14,
    left: 12,
    right: 12,
    backgroundColor: '#0d2019cc',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  brand: { color: colors.accent, fontWeight: '800', marginBottom: 2 },
  title: { color: colors.text, fontWeight: '700', fontSize: 16 },
  link: { color: colors.accent, fontWeight: '700' },

  actionBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 18,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  actBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#0d2019cc',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
  },
  actTxt: { color: colors.text, fontWeight: '700' },

  reticleWrap: { position: 'absolute', top: '50%', left: '50%', transform: [{ translateX: -12 }, { translateY: -12 }] },
  reticle: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 1.5, borderColor: colors.accent,
    backgroundColor: 'transparent',
  },
});
