import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { AlertItem, Zone } from './types';

export const colors = { bg:'#0b1c16', panel:'#142821', border:'#1e3a31', text:'#e5efe9' };

export const Panel: React.FC<React.PropsWithChildren> = ({ children }) =>
  <View style={styles.panel}>{children}</View>;

export function ZonePill({ z }: { z: Zone }) {
  return (
    <View style={[styles.pill, { borderColor: z.color }]}>
      <View style={[styles.dot, { backgroundColor: z.color }]} />
      <Text style={styles.pillText}>{z.id}</Text>
    </View>
  );
}

export function AlertRow({ a, onAck }: { a: AlertItem; onAck: () => void }) {
  const levelColor = a.level==='HIGH' ? '#ef4444' : a.level==='MED' ? '#f59e0b' : '#10b981';
  return (
    <View style={[styles.alertRow, { borderLeftColor: levelColor }]}>
      <Text style={styles.alertTitle}>{a.title}</Text>
      <Text style={styles.alertDetail}>{a.detail}</Text>
      <View style={{ flexDirection:'row', gap:12, marginTop:8 }}>
        {!a.acknowledged && (
          <TouchableOpacity onPress={onAck} style={styles.btn}>
            <Text style={{ color:'#e5efe9' }}>Acknowledge</Text>
          </TouchableOpacity>
        )}
        <Text style={{ color:'#9fb6ad' }}>{a.time}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel:{ backgroundColor:colors.panel, borderColor:colors.border, borderWidth:1, borderRadius:16, padding:12 },
  pill:{ flexDirection:'row', alignItems:'center', borderWidth:1, paddingHorizontal:10, paddingVertical:6, borderRadius:999, gap:6, marginRight:8, marginBottom:8 },
  dot:{ width:8, height:8, borderRadius:4 },
  pillText:{ color:colors.text, fontWeight:'600' },
  alertRow:{ padding:12, borderRadius:12, backgroundColor:'#0f231c', borderWidth:1, borderColor:colors.border, borderLeftWidth:4, marginBottom:10 },
  alertTitle:{ color:colors.text, fontWeight:'700' },
  alertDetail:{ color:'#cfe3dc', marginTop:4 },
  btn:{ backgroundColor:'#1e3a31', borderRadius:10, paddingHorizontal:12, paddingVertical:6 }
});
