import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import MapView, { Marker, Polygon, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useApp } from '../src/store';
import { seedZones, startUnit, mockPath } from '../src/mock';
import { Panel, ZonePill, colors } from '../src/ui';
import type { Zone } from '../src/types';

export default function MapScreen({ navigation }: any) {
  const { zones, setZones, unit, setUnit, checkGeofences } = useApp();
  const [ready, setReady] = useState<boolean>(false);
  const step = useRef<number>(0);
  const mapRef = useRef<MapView | null>(null);

  // Seed zones + get initial location once
  useEffect(() => {
    setZones(seedZones);
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setUnit(startUnit);
        setReady(true);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setUnit({ id: 'U-01', lat: loc.coords.latitude, lng: loc.coords.longitude });
      setReady(true);
    })();
  }, []);

  // Mock movement along a predefined path (kept for demo)
  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => {
      const p = mockPath[step.current % mockPath.length];
      setUnit({ id: 'U-01', lat: p[0], lng: p[1] });
      checkGeofences();
      step.current += 1;
    }, 3000);
    return () => clearInterval(id);
  }, [ready]);

  // --- SOS helpers ---
  const openSMS = async () => {
    const body = `SOS! Need assistance. My coords: ${unit.lat.toFixed(5)}, ${unit.lng.toFixed(5)}`;
    await Linking.openURL(`sms:&body=${encodeURIComponent(body)}`);
  };
  const makeCall = async () => {
    // Opens dialer so user can choose a number (or put a specific number like 'tel:+123456')
    await Linking.openURL('tel:');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: startUnit.lat,
          longitude: startUnit.lng,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        customMapStyle={darkStyle}
      >
        {/* Zones */}
        {zones.map((z: Zone) =>
          z.polygon ? (
            <Polygon
              key={z.id}
              coordinates={z.polygon.coords.map(
                ([lat, lng]: [number, number]) => ({ latitude: lat, longitude: lng })
              )}
              strokeColor={z.color}
              fillColor={`${z.color}55`}
              strokeWidth={2}
            />
          ) : z.circle ? (
            <Circle
              key={z.id}
              center={{ latitude: z.circle.center[0], longitude: z.circle.center[1] }}
              radius={z.circle.radiusM}
              strokeColor={z.color}
              fillColor={`${z.color}44`}
              strokeWidth={2}
            />
          ) : null
        )}

        {/* Unit marker */}
        <Marker coordinate={{ latitude: unit.lat, longitude: unit.lng }}>
          <View style={styles.marker}>
            <Text style={{ color: '#0b1c16', fontWeight: '700' }}>U</Text>
          </View>
        </Marker>
      </MapView>

      {/* Top bar */}
      <View style={styles.topBar}>
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>
          Geo-Based Early Warning
        </Text>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Alerts')}>
            <Text style={{ color: '#9fe6d1', fontWeight: '700' }}>Alerts →</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Chat')}>
            <Text style={{ color: '#9fe6d1', fontWeight: '700' }}>AI →</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Stats')}>
            <Text style={{ color: '#9fe6d1', fontWeight: '700' }}>Stats →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom panel: zone pills */}
      <View style={{ position: 'absolute', bottom: 18, left: 12, right: 12 }}>
        <Panel>
          <Text style={{ color: '#cfe3dc', marginBottom: 8 }}>Risk Zones</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {zones.map((z: Zone) => (
              <ZonePill key={z.id} z={z} />
            ))}
          </View>
        </Panel>
      </View>

      {/* SOS floating buttons */}
      <View style={{ position: 'absolute', right: 12, bottom: 110, gap: 10 }}>
        <TouchableOpacity
          onPress={openSMS}
          style={{ backgroundColor: '#b91c1c', paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16 }}
        >
          <Text style={{ color: 'white', fontWeight: '700' }}>SOS – SMS</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={makeCall}
          style={{ backgroundColor: '#ef4444', paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16 }}
        >
          <Text style={{ color: 'white', fontWeight: '700' }}>SOS – Call</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  marker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#34d399',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#064e3b',
  },
  topBar: {
    position: 'absolute',
    top: 14,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0d2019cc',
    borderColor: '#1e3a31',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});

const darkStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0b1c16' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#a7b4ad' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1c16' }] },
];
