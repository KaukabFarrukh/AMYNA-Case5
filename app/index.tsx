import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Modal,
  Switch,
} from 'react-native';
import MapView, {
  Polygon,
  Circle,
  PROVIDER_GOOGLE,
  MapType,
  AnimatedRegion,
  Marker,
} from 'react-native-maps';
import * as Location from 'expo-location';
import { useApp } from '../src/store';
import { seedZones, startUnit, mockPath } from '../src/mock';
import { Panel, ZonePill, colors, TopBar, ActionBar, Reticle } from '../src/ui';
import type { Zone, AlertItem } from '../src/types';

export default function MapScreen({ navigation }: any) {
  const { zones, setZones, unit, setUnit, checkGeofences, alerts } = useApp();

  const [ready, setReady] = useState(false);
  const [showZones, setShowZones] = useState(true);
  const [showTrail, setShowTrail] = useState(false); // reserved for later
  const [mapType, setMapType] = useState<MapType>('standard');
  const [layersOpen, setLayersOpen] = useState(false);

  // Animation + banner state
  const animCoord = useRef<AnimatedRegion | null>(null);
  const step = useRef(0);
  const mapRef = useRef<MapView | null>(null);
  const listenerId = useRef<string | null>(null);
  const [banner, setBanner] = useState<AlertItem | null>(null);
  const bannerTimer = useRef<NodeJS.Timeout | null>(null);

  // Seed zones + initial position + animated region
  useEffect(() => {
    setZones(seedZones);

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      let lat = startUnit.lat;
      let lng = startUnit.lng;

      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        lat = loc.coords.latitude;
        lng = loc.coords.longitude;
      }

      setUnit({ id: 'U-01', lat, lng });

      const region = new AnimatedRegion({
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.0001,
        longitudeDelta: 0.0001,
      });
      animCoord.current = region;

      // Keep store in sync while animating; run geofence checks continuously
      listenerId.current = region.addListener(({ latitude, longitude }) => {
        setUnit({ id: 'U-01', lat: latitude, lng: longitude });
        checkGeofences();
      });

      setReady(true);
    })();

    return () => {
      if (animCoord.current && listenerId.current) {
        animCoord.current.removeListener(listenerId.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smooth mock movement (fixes: use cast to any + always pass a callback to start)
  useEffect(() => {
    if (!ready || !animCoord.current) return;

    const hop = () => {
      const next = mockPath[step.current % mockPath.length];

      // TS quirk: AnimatedRegion has a custom timing signature – cast to any
      (animCoord.current as any)
        .timing({
          latitude: next[0],
          longitude: next[1],
          duration: 3000,
          useNativeDriver: false,
        })
        .start(() => {
          step.current += 1;
          hop();
        });
    };

    hop();
    return () => (animCoord.current as any)?.stopAnimation(() => {});
  }, [ready]);

  // Show a banner for 3s when a new alert arrives
  useEffect(() => {
    if (alerts.length === 0) return;
    const newest = alerts[0];
    setBanner(newest);
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), 3000);
  }, [alerts]);

  // SOS helpers
  const openSMS = async () => {
    const body = `SOS! Need assistance. My coords: ${unit.lat.toFixed(
      5
    )}, ${unit.lng.toFixed(5)}`;
    const url = `sms:?&body=${encodeURIComponent(body)}`;
    await Linking.openURL(url);
  };

  const makeCall = async () => {
    await Linking.openURL('tel:');
  };

  const centerOnUnit = () => {
    if (!mapRef.current) return;
    mapRef.current.animateCamera(
      {
        center: { latitude: unit.lat, longitude: unit.lng },
        zoom: 16,
      },
      { duration: 500 }
    );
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
        {showZones &&
          zones.map((z: Zone) =>
            z.polygon ? (
              <Polygon
                key={z.id}
                coordinates={z.polygon.coords.map(([lat, lng]) => ({
                  latitude: lat,
                  longitude: lng,
                }))}
                strokeColor={z.color}
                fillColor={`${z.color}55`}
                strokeWidth={2}
              />
            ) : z.circle ? (
              <Circle
                key={z.id}
                center={{
                  latitude: z.circle.center[0],
                  longitude: z.circle.center[1],
                }}
                radius={z.circle.radiusM}
                strokeColor={z.color}
                fillColor={`${z.color}44`}
                strokeWidth={2}
              />
            ) : null
          )}

        {/* Animated “U” marker (TS-friendly with cast) */}
        {animCoord.current && (
          <Marker.Animated coordinate={animCoord.current as any}>
            <View style={styles.marker}>
              <Text style={{ color: '#0b1c16', fontWeight: '700' }}>U</Text>
            </View>
          </Marker.Animated>
        )}
      </MapView>

      {/* Reticle overlay */}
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
        onMap={centerOnUnit}
        onLayers={() => setLayersOpen(true)}
        onCenter={centerOnUnit}
      />

      {/* Zone pills */}
      <View style={{ position: 'absolute', bottom: 88, left: 12, right: 12 }}>
        <Panel>
          <Text style={{ color: '#cfe3dc', marginBottom: 8 }}>Risk Zones</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {zones.map((z) => (
              <ZonePill key={z.id} z={z} />
            ))}
          </View>
        </Panel>
      </View>

      {/* SOS buttons */}
      <View style={{ position: 'absolute', right: 12, bottom: 150, gap: 10 }}>
        <TouchableOpacity onPress={openSMS} style={styles.sos1}>
          <Text style={styles.sosTxt}>SOS – SMS</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={makeCall} style={styles.sos2}>
          <Text style={styles.sosTxt}>SOS – Call</Text>
        </TouchableOpacity>
      </View>

      {/* Layers modal */}
      <Modal
        animationType="fade"
        transparent
        visible={layersOpen}
        onRequestClose={() => setLayersOpen(false)}
      >
        <View style={styles.modalWrap}>
          <Panel style={{ width: '88%' }}>
            <Text
              style={{
                color: colors.text,
                fontWeight: '700',
                fontSize: 16,
                marginBottom: 10,
              }}
            >
              Layers
            </Text>

            <Row label="Show Zones">
              <Switch value={showZones} onValueChange={setShowZones} />
            </Row>

            <Row label="Show Unit Trail">
              <Switch value={showTrail} onValueChange={setShowTrail} />
            </Row>

            <Row label="Map Type">
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setMapType('standard')}
                  style={[
                    styles.mapTypeBtn,
                    mapType === 'standard' && styles.mapTypeSel,
                  ]}
                >
                  <Text style={styles.mapTypeTxt}>Vector</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setMapType('hybrid')}
                  style={[
                    styles.mapTypeBtn,
                    mapType === 'hybrid' && styles.mapTypeSel,
                  ]}
                >
                  <Text style={styles.mapTypeTxt}>Satellite</Text>
                </TouchableOpacity>
              </View>
            </Row>

            <TouchableOpacity
              onPress={() => setLayersOpen(false)}
              style={styles.closeBtn}
            >
              <Text style={{ color: colors.text, fontWeight: '700' }}>Close</Text>
            </TouchableOpacity>
          </Panel>
        </View>
      </Modal>

      {/* Pop-up alert banner */}
      {banner && (
        <View style={styles.bannerWrap}>
          <Panel style={{ paddingVertical: 10 }}>
            <Text style={{ color: '#e5efe9', fontWeight: '800' }}>
              {banner.title}
            </Text>
            <Text style={{ color: '#cfe3dc' }}>{banner.detail}</Text>
          </Panel>
        </View>
      )}
    </View>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
      }}
    >
      <Text style={{ color: '#cfe3dc' }}>{label}</Text>
      {children}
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
  sosTxt: { color: 'white', fontWeight: '700' },
  sos1: {
    backgroundColor: '#b91c1c',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
  },
  sos2: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
  },
  modalWrap: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapTypeBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  mapTypeSel: { backgroundColor: '#1b3a30' },
  mapTypeTxt: { color: colors.text, fontWeight: '700' },
  closeBtn: {
    marginTop: 6,
    alignSelf: 'flex-end',
    backgroundColor: '#1e3a31',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  bannerWrap: { position: 'absolute', top: 66, left: 12, right: 12 },
});

/** Dark TAK-like style */
const takDarkStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0a1813' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8aa79e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0a1813' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#0e221b' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0c1e19' }] },
  { featureType: 'poi', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];
