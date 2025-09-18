import React, { useEffect, useState, useRef } from 'react';
// import BackgroundFetch from "react-native-background-fetch";
import { View, Text, StyleSheet, Alert, Platform, StatusBar, Dimensions, Animated } from 'react-native';
import { useNavigation, useRoute, useIsFocused } from '@react-navigation/native';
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

const { width, height } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const isFocused = useIsFocused();
  
  // Extract touristId from route params
  const { touristId } = route.params as { touristId: string };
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
  const mapRef = useRef<MapView>(null); // Ref for MapView

  // Animation refs (persist across renders)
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
  }, [fadeAnim, slideAnim]);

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
    /*
    const configureBackgroundFetch = async () => {
      try {
        const status = await BackgroundFetch.configure(
          {
            minimumFetchInterval: 15, // <-- minutes (15 is minimum allowed)
            stopOnTerminate: false,
            startOnBoot: true,
            enableHeadless: true,
            requiredNetworkType: BackgroundFetch.NETWORK_TYPE_ANY,
            requiresCharging: false,
            requiresDeviceIdle: false,
            requiresBatteryNotLow: false,
          },
          async (taskId) => {
            console.log('[BackgroundFetch] taskId: ', taskId);

            // Your background location logic here
            try {
              const permission =
                Platform.OS === 'android'
                  ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
                  : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
              const result = await request(permission);

              if (result === 'granted') {
                Geolocation.getCurrentPosition(
                  async (position) => {
                    const { latitude, longitude } = position.coords;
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
                      console.error('Error sending location update in background:', apiError);
                    }
                  },
                  (posError) => {
                    setError(`Location error: ${posError.message}`);
                    setIsLoading(false);
                    console.error('Background Geolocation Error:', posError);
                  },
                  { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
                );
              } else {
                setError('Location permission not granted for background fetch.');
                setIsLoading(false);
              }
            } catch (err) {
              setError('Failed to get background location.');
              setIsLoading(false);
              console.error('Background Fetch Location Error:', err);
            }

            BackgroundFetch.finish(taskId);
          },
          (error) => {
            console.error('[BackgroundFetch] Failed to configure: ', error);
          }
        );

        if (status === BackgroundFetch.STATUS_AVAILABLE) {
          console.log('[BackgroundFetch] Configured successfully');
          BackgroundFetch.start();
        } else {
          console.warn('[BackgroundFetch] Not available:', status);
        }

        // Geo-fencing (simplified for prototype)
        const zones = await fetchGeoFencingZones();
        setGeoFencingZones(zones);

      } catch (err) {
        setError('Failed to initialize background services.');
        setIsLoading(false);
        console.error('Background Service Init Error:', err);
      }
    };

    configureBackgroundFetch();
    */

    // Foreground location updates (optional, can be combined with background)
    const watchId = Geolocation.watchPosition(
      async (position) => {
        console.log('Geolocation position received:', position);
        const { latitude, longitude } = position.coords;
        setLocation({ latitude, longitude });
        setError(null);
        if (isLoading) setIsLoading(false);

        // Animate map to current location
        if (mapRef.current) {
          mapRef.current.animateToRegion({
            latitude,
            longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }, 1000); // Animation duration in milliseconds
        }

        // Send location update to backend and get safety score/status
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
          console.error('Error sending location update to backend:', apiError);
        }
      },
      (posError) => {
        console.error('Foreground Geolocation Error:', posError);
        setError(`Location error: ${posError.message}`);
        setIsLoading(false);
      },
      { enableHighAccuracy: true, interval: 5000, distanceFilter: 10 }
    );

    return () => {
      // BackgroundFetch.stop();
      Geolocation.clearWatch(watchId);
    };
  }, [touristId, isLoading]); // Added isLoading to dependencies

  const handleLogout = () => {
    navigation.navigate('Signup'); // Navigate back to Signup screen
  };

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
    if (score >= 80) return '#10B981'; // Green
    if (score >= 60) return '#F59E0B'; // Amber
    if (score >= 40) return '#EF4444'; // Red
    return '#6B7280'; // Gray
  };

  const getSafetyScoreLabel = (score: number) => {
    if (score >= 80) return 'SAFE';
    if (score >= 60) return 'CAUTION';
    if (score >= 40) return 'ALERT';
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

  const handleRecenterMap = () => {
    if (mapRef.current && location) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      }, 500);
    }
  };

  const handlePanicSent = async () => {
    console.log('handlePanicSent called.');
    try {
      const touristDetails = await getTourist(touristId);
      console.log('Tourist details fetched after panic:', touristDetails);
      if (touristDetails) {
        setSafetyScore(touristDetails.safety_score);
        setCurrentStatus(touristDetails.status);
        console.log(`Updated safetyScore to ${touristDetails.safety_score} and currentStatus to ${touristDetails.status}`);
      }
    } catch (error) {
      console.error('Error refreshing tourist data after panic:', error);
    }
  };

  const handleChatBot = () => {
    // Navigate to chatbot screen or implement chatbot functionality
    navigation.navigate('TouristSearch'); // Using existing search screen for now
  };

  const renderLoadingOverlay = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingIconContainer}>
              <ActivityIndicator size="large" color="#6366F1" accessibilityLabel={t('home.acquiring_gps')} />
              <Text style={styles.loadingEmoji}>🛰️</Text>
            </View>
            <Text style={styles.loadingText}>{t('home.acquiring_gps')}</Text>
            <Text style={styles.loadingSubtext}>{t('home.acquiring_gps_subtext')}</Text>
          </View>
        </View>
      );
    }
    return null;
  };

  const renderErrorOverlay = () => {
    if (error && !isLoading) {
      return (
        <View style={styles.errorOverlay}>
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
        </View>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Card 1: Map Container - Top Half */}
      <Surface style={styles.mapCard} elevation={4}>
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            provider="google"
            style={styles.map}
            region={{
              latitude: location?.latitude || 37.78825,
              longitude: location?.longitude || -122.4324,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}
            showsUserLocation={true}
            scrollEnabled={true}
            zoomEnabled={true}
            pitchEnabled={true}
            rotateEnabled={true}
            accessibilityLabel={t('home.map_view')}
            accessibilityHint={t('home.map_view_hint')}
          >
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

          {/* Loading and Error Overlays */}
          {renderLoadingOverlay()}
          {renderErrorOverlay()}

          {/* Top Right Share Button */}
          <IconButton
            icon="share-variant-outline"
            size={24}
            iconColor="#FFFFFF"
            style={styles.shareButtonOverlay}
            onPress={handleShareLocation}
            accessibilityLabel={t('home.share_safety_id')}
            accessibilityHint={t('home.share_safety_id_hint')}
          />

          {/* Bottom Left Timer with Controls */}
          <View style={styles.timerOverlay}>
            <View style={styles.timerControls}>
              <IconButton
                icon="minus"
                size={20}
                iconColor="#6366F1"
                style={styles.timerControlButton}
                onPress={handleReduceTrip}
                accessibilityLabel={t('home.reduce_trip')}
                accessibilityHint={t('home.reduce_trip_hint')}
              />
              <View style={styles.timerContent}>
                <Text style={styles.timerLabel}>Trip Ends</Text>
                <Text style={styles.timerValue}>{remainingTime}</Text>
              </View>
              <IconButton
                icon="plus"
                size={20}
                iconColor="#6366F1"
                style={styles.timerControlButton}
                onPress={handleExtendTrip}
                accessibilityLabel={t('home.extend_trip')}
                accessibilityHint={t('home.extend_trip_hint')}
              />
            </View>
          </View>

          {/* Bottom Right Recenter Button */}
          <IconButton
            icon="crosshairs-gps"
            size={24}
            iconColor="#FFFFFF"
            style={styles.recenterButtonOverlay}
            onPress={handleRecenterMap}
            accessibilityLabel="Recenter Map"
            accessibilityHint="Recenter map to your current location"
          />
        </View>
      </Surface>

      {/* Bottom Section with Two Cards */}
      <View style={styles.bottomCardsContainer}>
        {/* Card 2: Status Card - Bottom Left */}
        <Surface style={styles.statusCard} elevation={4}>
          <View style={styles.statusCardContent}>
            <Text style={styles.cardHeading}>STATUS</Text>
            
            {/* Top Half: Safety Score */}
            <View style={styles.statusTopHalf}>
              {safetyScore !== null ? (
                <Surface style={[ 
                  styles.scoreCard,
                  { borderColor: getSafetyScoreColor(safetyScore) }
                ]} elevation={2}>
                  <Text style={[styles.scoreLabel, { color: getSafetyScoreColor(safetyScore) }]}>
                    {getSafetyScoreLabel(safetyScore)}
                  </Text>
                  <Text style={[styles.scoreValue, { color: getSafetyScoreColor(safetyScore) }]}>
                    {safetyScore}/100
                  </Text>
                </Surface>
              ) : (
                <Surface style={[styles.scoreCard, { borderColor: '#6366F1' }]} elevation={2}>
                  <Text style={[styles.scoreLabel, { color: '#6366F1' }]}>
                    CALCULATING
                  </Text>
                  <Text style={[styles.scoreValue, { color: '#6366F1' }]}>
                    --/100
                  </Text>
                </Surface>
              )}
            </View>

            {/* Bottom Half: Current Status */}
            <View style={styles.statusBottomHalf}>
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
            </View>
          </View>
        </Surface>

        {/* Card 3: Help Card - Bottom Right */}
        <Surface style={styles.helpCard} elevation={4}>
          <View style={styles.helpCardContent}>
            <Text style={styles.cardHeading}>HELP</Text>
            
            {/* Top Half: Panic Button (Integrated) */}
            <View style={styles.helpTopHalf}>
              <View style={styles.integratedPanicContainer}>
                {isFocused && <PanicButton
                  touristId={touristId}
                  onPanicSent={handlePanicSent}
                  style={styles.integratedPanicButton}
                />}
              </View>
            </View>

            {/* Bottom Half: Chat Button */}
            <View style={styles.helpBottomHalf}>
              <IconButton
                icon="message-outline"
                size={36}
                iconColor="#10B981"
                style={styles.chatBotButton}
                onPress={handleChatBot}
                accessibilityLabel="Open Chatbot"
                accessibilityHint="Open chatbot for assistance"
              />
              <Text style={styles.chatText}>CHAT</Text>
            </View>
          </View>
        </Surface>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F9FAFB',
    padding: 12,
  },

  // Card 1: Map Container - takes top half of screen
  mapCard: {
    flex: 1,
    marginBottom: 12,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
  },
  map: {
    width: '100%',
    height: '100%',
  },

  // Overlays on Map
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingContainer: { 
    alignItems: 'center', 
    paddingVertical: 20 
  },
  loadingIconContainer: {
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    backgroundColor: '#F3F4F6',
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: 20, 
    position: 'relative',
  },
  loadingEmoji: { 
    fontSize: 32, 
    position: 'absolute' 
  },
  loadingText: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#1F2937', 
    marginBottom: 8 
  },
  loadingSubtext: { 
    fontSize: 14, 
    color: '#6B7280' 
  },
  errorContainer: { 
    alignItems: 'center', 
    paddingVertical: 20 
  },
  errorIcon: { 
    fontSize: 48, 
    marginBottom: 16 
  },
  errorText: {
    fontSize: 16, 
    color: '#EF4444', 
    textAlign: 'center',
    marginBottom: 20, 
    lineHeight: 24,
  },
  retryButton: { 
    borderColor: '#EF4444', 
    borderWidth: 2, 
    borderRadius: 12 
  },
  retryButtonText: { 
    color: '#EF4444', 
    fontWeight: '600' 
  },

  // Share Button Overlay (Top Right)
  shareButtonOverlay: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#6366F1',
    borderRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 100,
  },

  // Recenter Button Overlay (Bottom Right of Map)
  recenterButtonOverlay: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: '#6366F1',
    borderRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 100,
  },

  // Timer Overlay (Bottom Left of Map)
  timerOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    zIndex: 200,
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  timerControlButton: {
    backgroundColor: 'transparent',
    margin: 0,
  },
  timerContent: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  timerLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  timerValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1F2937',
    marginTop: 2,
  },

  // Bottom Cards Container
  bottomCardsContainer: {
    flexDirection: 'row',
    height: height * 0.35, // Roughly 35% of screen height
    gap: 12,
  },

  // Card 2: Status Card
  statusCard: {
    flex: 1,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  statusCardContent: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  statusTopHalf: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBottomHalf: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Card 3: Help Card
  helpCard: {
    flex: 1,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  helpCardContent: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  helpTopHalf: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
  },
  helpBottomHalf: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
  },

  // Common Card Elements
  cardHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 1,
  },

  // Status Elements
  statusChip: { 
    paddingVertical: 6, 
    paddingHorizontal: 12, 
    borderRadius: 20,
    minWidth: 100,
  },
  statusText: { 
    fontSize: 10, 
    fontWeight: '700',
    textAlign: 'center',
  },
  scoreCard: {
    borderWidth: 2, 
    borderRadius: 12, 
    paddingVertical: 8,
    paddingHorizontal: 12, 
    alignItems: 'center',
    minWidth: 80,
  },
  scoreLabel: { 
    fontSize: 8, 
    fontWeight: '700', 
    marginBottom: 2,
    textAlign: 'center',
  },
  scoreValue: { 
    fontSize: 14, 
    fontWeight: '800',
    textAlign: 'center',
  },

  // Help Elements - Integrated Panic Button
  integratedPanicContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  integratedPanicButton: {
    // This style will be passed to PanicButton to override its floating styles
    position: 'relative',
    bottom: 'auto',
    right: 'auto',
    margin: 0,
    // You may need to adjust these based on your PanicButton component's implementation
  },

  // Help Elements - Chat Button
  chatBotButton: {
    backgroundColor: '#10B98120',
    borderRadius: 24,
    width: 48,
    height: 48,
    marginBottom: 4,
  },
  chatText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
    textAlign: 'center',
  },
});

// Export as default
export default HomeScreen;
