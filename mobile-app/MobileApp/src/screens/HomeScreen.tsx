import BackgroundGeolocation from "react-native-background-geolocation";
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Alert, Platform, StatusBar, Dimensions, Animated } from 'react-native';
import {
  Button,
  ActivityIndicator,
  useTheme,
  IconButton,
  Surface,
} from 'react-native-paper';
import Geolocation from 'react-native-geolocation-service';
import { request, PERMISSIONS } from 'react-native-permissions';
import { updateLocation, getTourist, extendTrip, reduceTrip, fetchGeoFencingZones, GeoFencingZone } from '../services/api';
import PanicButton from '../components/PanicButton';
import MapView, { Marker } from 'react-native-maps';
import { useTranslation } from 'react-i18next';

interface HomeScreenProps {
  touristId: string;
}

const { width } = Dimensions.get('window');

const HomeScreen: React.FC<HomeScreenProps> = ({ touristId }) => {
  const { t } = useTranslation();
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [safetyScore, setSafetyScore] = useState<number | null>(null);
  const [currentStatus, setCurrentStatus] = useState<string | null>(null);
  const [tripEndDate, setTripEndDate] = useState<number | null>(null);
  const [remainingTime, setRemainingTime] = useState<string>('Loading...');
  const [geoFencingZones, setGeoFencingZones] = useState<GeoFencingZone[]>([]); // New state for zones
  const theme = useTheme();

  // Animation refs (persist across renders)
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();

    const startPulse = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    if (!isLoading && location) {
      startPulse();
    }
  }, [isLoading, location, fadeAnim, slideAnim, pulseAnim]);

  useEffect(() => {
    const fetchTouristDetails = async () => {
      try {
        const touristDetails = await getTourist(touristId);
        if (touristDetails?.trip_end_date) {
          setTripEndDate(touristDetails.trip_end_date);
        }
      } catch (err) {
        console.error('Error fetching tourist trip details:', err);
      }
    };
    fetchTouristDetails();
  }, [touristId]);

  useEffect(() => {
    let timerInterval: NodeJS.Timeout | null = null;

    if (tripEndDate) {
      timerInterval = setInterval(() => {
        const now = Date.now();
        const timeLeft = tripEndDate - now;

        if (timeLeft <= 0) {
          setRemainingTime('Trip Ended');
          if (timerInterval) clearInterval(timerInterval);
        } else {
          const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
          const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
          setRemainingTime(`${days}d ${hours}h ${minutes}m ${seconds}s`);
        }
      }, 1000);
    } else {
      setRemainingTime('N/A');
    }

    return () => {
      if (timerInterval) clearInterval(timerInterval);
    };
  }, [tripEndDate]);

  useEffect(() => {
    const initBackgroundGeolocation = async () => {
      try {
        const permission =
          Platform.OS === 'android'
            ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
            : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
        const result = await request(permission);

        if (result !== 'granted') {
          setError('Location permission is required for safety monitoring.');
          setIsLoading(false);
          return;
        }

        await BackgroundGeolocation.ready({
          // Geolocation Config
          desiredAccuracy: BackgroundGeolocation.DESIRED_ACCURACY_HIGH,
          distanceFilter: 10,
          // Activity Recognition
          stopOnTerminate: false,
          startOnBoot: true,
          // HTTP & Persistence
          url: 'http://172.18.1.57:3002/api/location',
          autoSync: true,
          params: {
            touristId: touristId,
          },
        });

        const zones = await fetchGeoFencingZones();
        setGeoFencingZones(zones);

        await BackgroundGeolocation.addGeofences(
          zones.map((zone) => ({
            identifier: zone.id,
            radius: zone.radius,
            latitude: zone.latitude,
            longitude: zone.longitude,
            notifyOnEntry: true,
            notifyOnExit: true,
          }))
        );

        BackgroundGeolocation.onGeofence((event) => {
          const enteredZone = zones.find((z) => z.id === event.identifier);
          if (enteredZone) {
            Alert.alert(
              'Geo-fence Alert',
              enteredZone.alert_message ||
                `You have entered a ${enteredZone.type} zone: ${enteredZone.name}`
            );
          }
        });

        BackgroundGeolocation.onLocation(async (location) => {
          const { latitude, longitude } = location.coords;
          setLocation({ latitude, longitude });
          setError(null);
          if (isLoading) setIsLoading(false);

          try {
            const response = await updateLocation(touristId, latitude, longitude);
            if (response?.notification) {
              Alert.alert('🚨 Geo-fence Alert', response.notification);
            }
            if (response?.safetyScore !== undefined) {
              setSafetyScore(response.safetyScore);
            }
            if (response?.newStatus) {
              setCurrentStatus(response.newStatus);
            }
          } catch (apiError) {
            console.error('Error sending location update:', apiError);
          }
        });

        BackgroundGeolocation.start();
      } catch (err) {
        setError('Failed to initialize background geolocation.');
        setIsLoading(false);
        console.warn(err);
      }
    };

    initBackgroundGeolocation();

    return () => {
      BackgroundGeolocation.removeListeners();
    };
  }, [touristId]);

  const handleShareLocation = () => {
    Alert.alert(
      t('home.share_safety_id'),
      `Share this ID with family or law enforcement.\n\nYour ID: ${touristId}`,
      [
        { text: 'Copy ID', onPress: () => console.log('Copy functionality needed') },
        { text: 'Share', onPress: () => console.log('Share functionality needed') },
        { text: 'Close', style: 'cancel' }
      ]
    );
  };

  const getSafetyScoreColor = (score: number) => {
    if (score >= 8) return '#10B981'; // Green
    if (score >= 6) return '#F59E0B'; // Amber
    if (score >= 4) return '#EF4444'; // Red
    return '#6B7280'; // Gray
  };

  const getSafetyScoreLabel = (score: number) => {
    if (score >= 8) return 'SAFE';
    if (score >= 6) return 'CAUTION';
    if (score >= 4) return 'ALERT';
    return 'DANGER';
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'safe': return '#10B981';
      case 'warning': return '#F59E0B';
      case 'danger': return '#EF4444';
      default: return '#6366F1';
    }
  };

  const handleExtendTrip = async () => {
    try {
      await extendTrip(touristId);
      const touristDetails = await getTourist(touristId);
      if (touristDetails?.trip_end_date) {
        setTripEndDate(touristDetails.trip_end_date);
      }
      Alert.alert('Trip Extended', 'Your trip duration has been extended by 1 day.');
    } catch (error) {
      console.error('Error extending trip:', error);
      Alert.alert('Error', 'Failed to extend trip duration.');
    }
  };

  const handleReduceTrip = async () => {
    try {
      await reduceTrip(touristId);
      const touristDetails = await getTourist(touristId);
      if (touristDetails?.trip_end_date) {
        setTripEndDate(touristDetails.trip_end_date);
      }
      Alert.alert('Trip Reduced', 'Your trip duration has been reduced by 1 day.');
    } catch (error) {
      console.error('Error reducing trip:', error);
      Alert.alert('Error', 'Failed to reduce trip duration.');
    }
  };

  const renderLocationContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingIconContainer}>
            <ActivityIndicator size="large" color="#6366F1" accessibilityLabel={t('home.acquiring_gps')} />
            <Text style={styles.loadingEmoji}>🛰️</Text>
          </View>
          <Text style={styles.loadingText}>{t('home.acquiring_gps')}</Text>
          <Text style={styles.loadingSubtext}>{t('home.acquiring_gps_subtext')}</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Button
            mode="outlined"
            onPress={() => {
              setError(null);
              setIsLoading(true);
            }}
            style={styles.retryButton}
            labelStyle={styles.retryButtonText}
            accessibilityLabel={t('home.retry')}
            accessibilityHint={t('home.retry_hint')}
          >
            Try Again
          </Button>
        </View>
      );
    }

    if (location) {
      return (
        <View style={styles.activeContainer}>
          <Animated.View style={[ 
            styles.locationIndicator,
            { transform: [{ scale: pulseAnim }] }
          ]}>
            <View style={styles.locationDot}>
              <Text style={styles.locationIcon}>📍</Text>
            </View>
          </Animated.View>

          <Text style={styles.activeTitle}>{t('home.location_active')}</Text>
          <Text style={styles.activeSubtitle}>{t('home.safety_monitored')}</Text>

          <MapView
            style={styles.map}
            region={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
            accessibilityLabel={t('home.map_view')}
            accessibilityHint={t('home.map_view_hint')}
          >
            <Marker
              coordinate={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              title="Your Location"
            />
            {geoFencingZones.map((zone) => (
              <MapView.Circle
                key={zone.id}
                center={{ latitude: zone.latitude, longitude: zone.longitude }}
                radius={zone.radius}
                strokeColor={zone.color || "#00F"}
                fillColor={zone.color ? `${zone.color}33` : "rgba(0,0,255,0.2)"} // Add some transparency
              />
            ))}
          </MapView>

          <View style={styles.statusRow}>
            {currentStatus ? (
              <View style={[ 
                styles.statusChip,
                { backgroundColor: getStatusColor(currentStatus) + '20' }
              ]}>
                <Text style={[styles.statusText, { color: getStatusColor(currentStatus) }]}>
                  🛡️ {currentStatus.toUpperCase()}
                </Text>
              </View>
            ) : (
              <View style={[styles.statusChip, { backgroundColor: '#6366F120' }]}>
                <Text style={[styles.statusText, { color: '#6366F1' }]}>
                  🛡️ MONITORING
                </Text>
              </View>
            )}

            {safetyScore !== null ? (
              <Surface style={[ 
                styles.scoreCard,
                { borderColor: getSafetyScoreColor(safetyScore) }
              ]} elevation={3}>
                <Text style={[styles.scoreLabel, { color: getSafetyScoreColor(safetyScore) }]}>
                  {getSafetyScoreLabel(safetyScore)}
                </Text>
                <Text style={[styles.scoreValue, { color: getSafetyScoreColor(safetyScore) }]}>
                  {safetyScore}/10
                </Text>
              </Surface>
            ) : (
              <Surface style={[styles.scoreCard, { borderColor: '#6366F1' }]} elevation={3}>
                <Text style={[styles.scoreLabel, { color: '#6366F1' }]}>
                  CALCULATING
                </Text>
                <Text style={[styles.scoreValue, { color: '#6366F1' }]}>
                  --/10
                </Text>
              </Surface>
            )}
          </View>

          <View style={styles.timerContainer}>
            <Text style={styles.timerLabel}>Trip Ends In:</Text>
            <Text style={styles.timerValue}>{remainingTime}</Text>
            <View style={styles.timerButtons}>
              <Button
                mode="outlined"
                onPress={handleReduceTrip}
                style={styles.timerButton}
                labelStyle={styles.timerButtonText}
                icon="minus"
                accessibilityLabel={t('home.reduce_trip')}
                accessibilityHint={t('home.reduce_trip_hint')}
              >
                1 Day
              </Button>
              <Button
                mode="outlined"
                onPress={handleExtendTrip}
                style={styles.timerButton}
                labelStyle={styles.timerButtonText}
                icon="plus"
                accessibilityLabel={t('home.extend_trip')}
                accessibilityHint={t('home.extend_trip_hint')}
              >
                1 Day
              </Button>
            </View>
          </View>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1F2937" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('home.title')}</Text>
        <Text style={styles.headerSubtitle}>{t('home.subtitle')}</Text>
      </View>

      <Animated.View style={[ 
        styles.content,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}>
        <Surface style={styles.mainCard} elevation={8}>
          {renderLocationContent()}
        </Surface>

        <View style={styles.actionsContainer}>
          <Button
            icon="share-variant-outline"
            mode="contained"
            onPress={handleShareLocation}
            style={styles.shareButton}
            labelStyle={styles.shareButtonText}
            contentStyle={styles.shareButtonContent}
            accessibilityLabel={t('home.share_safety_id')}
            accessibilityHint={t('home.share_safety_id_hint')}
          >
            {t('home.share_safety_id')}
          </Button>

          <IconButton
            icon="information-outline"
            size={24}
            iconColor="#6B7280"
            style={styles.infoButton}
            onPress={() => Alert.alert(t('home.help_alert_title'), t('home.help_alert_message'))}
            accessibilityLabel={t('home.help_alert_title')}
            accessibilityHint={t('home.help_alert_hint')}
          />
        </View>

        <View style={styles.panicWrapper}>
          <PanicButton touristId={touristId} />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 30,
    paddingHorizontal: 24,
    backgroundColor: '#1F2937',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#D1D5DB',
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '400',
  },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 24 },
  mainCard: {
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: '#FFFFFF',
    marginBottom: 24,
  },
  loadingContainer: { alignItems: 'center', paddingVertical: 20 },
  loadingIconContainer: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#F3F4F6',
    alignItems: 'center', justifyContent: 'center', marginBottom: 20, position: 'relative',
  },
  loadingEmoji: { fontSize: 32, position: 'absolute' },
  loadingText: { fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 8 },
  loadingSubtext: { fontSize: 14, color: '#6B7280' },
  errorContainer: { alignItems: 'center', paddingVertical: 20 },
  errorIcon: { fontSize: 48, marginBottom: 16 },
  errorText: {
    fontSize: 16, color: '#EF4444', textAlign: 'center',
    marginBottom: 20, lineHeight: 24,
  },
  retryButton: { borderColor: '#EF4444', borderWidth: 2, borderRadius: 12 },
  retryButtonText: { color: '#EF4444', fontWeight: '600' },
  activeContainer: { alignItems: 'center' },
  locationIndicator: { marginBottom: 20 },
  locationDot: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#10B981',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  locationIcon: { fontSize: 32 },
  activeTitle: { fontSize: 24, fontWeight: '700', color: '#1F2937', marginBottom: 8 },
  activeSubtitle: { fontSize: 16, color: '#6B7280', marginBottom: 24, textAlign: 'center' },
  map: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 24,
  },
  coordsContainer: {
    flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 16, gap: 12,
  },
  coordCard: {
    flex: 1, paddingVertical: 16, paddingHorizontal: 16, borderRadius: 16,
    backgroundColor: '#F9FAFB', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB',
  },
  coordLabel: { fontSize: 10, fontWeight: '600', color: '#6B7280', letterSpacing: 1, marginBottom: 4 },
  coordValue: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, width: '100%' },
  statusChip: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20 },
  statusText: { fontSize: 14, fontWeight: '700' },
  scoreCard: {
    borderWidth: 2, borderRadius: 12, paddingVertical: 8,
    paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center',
  },
  scoreLabel: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  scoreValue: { fontSize: 16, fontWeight: '800' },
  timerContainer: {
    marginTop: 24, alignItems: 'center', paddingVertical: 16,
    backgroundColor: '#F9FAFB', borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  timerLabel: {
    fontSize: 14, fontWeight: '600', color: '#6B7280', marginBottom: 8,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  timerValue: { fontSize: 28, fontWeight: '800', color: '#1F2937', marginBottom: 16 },
  timerButtons: { flexDirection: 'row', gap: 12 },
  timerButton: { borderRadius: 12, borderColor: '#6366F1', borderWidth: 1, paddingHorizontal: 8 },
  timerButtonText: { color: '#6366F1', fontWeight: '600', fontSize: 14 },
  actionsContainer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 4, marginBottom: 24,
  },
  shareButton: {
    flex: 1, borderRadius: 16, backgroundColor: '#6366F1', marginRight: 12,
  },
  shareButtonContent: { paddingVertical: 8 },
  shareButtonText: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  infoButton: { backgroundColor: '#F3F4F6', borderRadius: 12 },
  panicWrapper: { alignItems: 'center', marginTop: 16 },
});

export default HomeScreen;
