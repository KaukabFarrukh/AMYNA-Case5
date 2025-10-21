import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Modal, Switch } from 'react-native';
import MapView, { Marker, Polygon, Circle, PROVIDER_GOOGLE, MapType } from 'react-native-maps';
import * as Location from 'expo-location';
import { useApp } from '../src/store';
import { seedZones, startUnit, mockPath } from '../src/mock';
import { Panel, ZonePill, colors, TopBar, ActionBar, Reticle } from '../src/ui';
import type { Zone } from '../src/types';

export default function MapScreen({ navigation }: any) {
  const { zones, setZones, unit, setUnit, checkGeofences } = useApp();
  const [ready, setReady] = useState<boolean>(false);
  const [showZones, setShowZones] = useState<boolean>(true);
  const [showTrail, setShowTrail] = useState<boolean>(false); // future use
  const [mapType, setMapType] = useState<MapType>('standard');
  const [layersOpen, setLayersOpen] = useState<boolean>(false);

  const step = useRef<number>(0);
  const mapRef = useRef<MapView | null>(null);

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

  // Mock movement demo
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

  const openSMS = async () => {
    const body = `SOS! Need assistance. My coords: ${unit.lat.toFixed(5)}, ${unit.lng.toFixed(5)}`;
    await Linking.openURL(`sms:&body=${encodeURIComponent(body)}`);
  };
  const makeCall = async () => { await Linking.openURL('tel:'); };

  const centerOnUnit = () => {
    if (!mapRef.current) return;
    mapRef.current.animateCamera({ center: { latitude: unit.lat, longitude: unit.lng }, zoom: 16 }, { duration: 600 });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_GOOGLE}
        mapType={mapType}
        initialRegion={{
          latitude: startUnit.lat,
          longitude: startUnit.lng,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
        customMapStyle={mapType === 'standard' ? takDarkStyle : undefined}
      >
        {/* Zones */}
        {showZones && zones.map((z: Zone) =>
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

      {/* Reticle overlay (TAK-like) */}
      <Reticle />

      {/* Top bar */}
      <TopBar
        title="Geo-Based Early Warning"
        onAlerts={() => navigation.navigate('Alerts')}
        onChat={() => navigation.navigate('Chat')}
        onStats={() => navigation.navigate('Stats')}
      />

      {/* Bottom action bar */}
      <ActionBar
        onMap={() => centerOnUnit()}
        onLayers={() => setLayersOpen(true)}
        onCenter={() => centerOnUnit()}
      />

      {/* Zones list (small panel above action bar) */}
      <View style={{ position: 'absolute', bottom: 88, left: 12, right: 12 }}>
        <Panel>
          <Text style={{ color: '#cfe3dc', marginBottom: 8 }}>Risk Zones</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {zones.map((z: Zone) => <ZonePill key={z.id} z={z} />)}
          </View>
        </Panel>
      </View>

      {/* SOS floating buttons */}
      <View style={{ position: 'absolute', right: 12, bottom: 150, gap: 10 }}>
        <TouchableOpacity onPress={openSMS} style={styles.sos1}><Text style={styles.sosTxt}>SOS – SMS</Text></TouchableOpacity>
        <TouchableOpacity onPress={makeCall} style={styles.sos2}><Text style={styles.sosTxt}>SOS – Call</Text></TouchableOpacity>
      </View>

      {/* Layers modal */}
      <Modal animationType="fade" transparent visible={layersOpen} onRequestClose={() => setLayersOpen(false)}>
        <View style={styles.modalWrap}>
          <Panel style={{ width: '88%' }}>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 10 }}>Layers</Text>

            <Row label="Show Zones">
              <Switch value={showZones} onValueChange={setShowZones} />
            </Row>

            <Row label="Show Unit Trail">
              <Switch value={showTrail} onValueChange={setShowTrail} />
            </Row>

            <Row label="Map Type">
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity onPress={() => setMapType('standard')} style={[styles.mapTypeBtn, mapType === 'standard' && styles.mapTypeSel]}><Text style={styles.mapTypeTxt}>Vector</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setMapType('hybrid')} style={[styles.mapTypeBtn, mapType === 'hybrid' && styles.mapTypeSel]}><Text style={styles.mapTypeTxt}>Satellite</Text></TouchableOpacity>
              </View>
            </Row>

            <TouchableOpacity onPress={() => setLayersOpen(false)} style={styles.closeBtn}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>Close</Text>
            </TouchableOpacity>
          </Panel>
        </View>
      </Modal>
    </View>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <Text style={{ color: '#cfe3dc' }}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  marker: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#34d399', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#064e3b',
  },
  sosTxt: { color: 'white', fontWeight: '700' },
  sos1: { backgroundColor: '#b91c1c', paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16 },
  sos2: { backgroundColor: '#ef4444', paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16 },
  modalWrap: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  mapTypeBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  mapTypeSel: { backgroundColor: '#1b3a30' },
  mapTypeTxt: { color: colors.text, fontWeight: '700' },
  closeBtn: { marginTop: 6, alignSelf: 'flex-end', backgroundColor: '#1e3a31', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
});

/** Dark TAK-like style (subtle labels, high-contrast ground) */
const takDarkStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0a1813' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8aa79e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0a1813' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#0e221b' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#8aa79e' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0c1e19' }] },
  { featureType: 'poi', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];
