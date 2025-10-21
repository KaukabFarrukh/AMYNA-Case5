import React from 'react';
import { ScrollView, Text } from 'react-native';
import { useApp } from '../src/store';
import type { AlertItem } from '../src/types';
import { AlertRow, Panel, colors } from '../src/ui';


export default function AlertsScreen() {
  const { alerts, acknowledge } = useApp();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg, padding: 12 }}>
      <Panel>
        <Text style={{ color: '#cfe3dc', marginBottom: 8 }}>Alert Feed</Text>
        {alerts.length === 0 ? (
          <Text style={{ color: '#a0b9b0' }}>No alerts yet.</Text>
        ) : (
          alerts.map((a: AlertItem) => (
            <AlertRow key={a.id} a={a} onAck={() => acknowledge(a.id)} />
          ))
        )}
      </Panel>
    </ScrollView>
  );
}
