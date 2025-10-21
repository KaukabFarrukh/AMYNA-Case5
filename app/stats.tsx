import React from 'react';
import { View, Text } from 'react-native';
import { useApp } from '../src/store';
import { Panel, colors } from '../src/ui';

export default function StatsScreen() {
  const { metrics } = useApp();
  const zones = Object.entries(metrics.zonesEntered);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: 12 }}>
      <Panel>
        <Text style={{ color: '#e5efe9', fontWeight: '700', fontSize: 16, marginBottom: 10 }}>Mission Stats</Text>
        <Text style={{ color: '#cfe3dc' }}>Total Alerts: {metrics.totalAlerts}</Text>
        <Text style={{ color: '#cfe3dc' }}>Acknowledged: {metrics.acknowledged}</Text>
        <Text style={{ color: '#cfe3dc', marginTop: 8, marginBottom: 6 }}>Entries by Zone:</Text>
        {zones.length === 0 ? (
          <Text style={{ color: '#9fb6ad' }}>No zone entries yet.</Text>
        ) : zones.map(([z, n]) => (
          <Text key={z} style={{ color: '#cfe3dc' }}>{z}: {n}</Text>
        ))}
      </Panel>
    </View>
  );
}
