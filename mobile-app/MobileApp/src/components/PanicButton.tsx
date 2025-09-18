import React, { useEffect, useRef } from 'react';
import { StyleSheet, Alert, Animated } from 'react-native';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { FAB, Portal, useTheme } from 'react-native-paper';
import { sendPanicAlert } from '../services/api';
import Geolocation from 'react-native-geolocation-service';

interface PanicButtonProps {
    touristId: string;
    onPanicSent?: () => void; // New callback prop
}

const PanicButton: React.FC<PanicButtonProps> = ({ touristId, onPanicSent }) => {
    const [loading, setLoading] = React.useState(false);
    const theme = useTheme();
    const scaleAnim = useRef(new Animated.Value(1)).current; // Animation value

    useEffect(() => {
        // Create a pulsating animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(scaleAnim, {
                    toValue: 1.15,
                    duration: 700,
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 1,
                    duration: 700,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, [scaleAnim]);

    const handlePanicPress = () => {
        Alert.alert(
            'Confirm Panic Alert',
            'Are you sure you want to send a panic alert? This will immediately share your location with the monitoring team.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'SEND ALERT',
                    onPress: async () => {
                        console.log('Panic button pressed. Loading set to true.');
                        const hasPermission = await requestLocationPermission();
                        if (!hasPermission) {
                            Alert.alert('Permission Denied', 'Location permission is required to send a panic alert.');
                            return;
                        }

                        setLoading(true);
                        Geolocation.getCurrentPosition(
                            async (position) => {
                                console.log('Geolocation position obtained for panic:', position);
                                try {
                                    console.log('Attempting to send panic alert...');
                                    await sendPanicAlert(touristId, position.coords.latitude, position.coords.longitude);
                                    console.log('Panic alert sent successfully.');
                                    Alert.alert('Alert Sent!', 'Your panic alert has been successfully sent. Help is on the way.');
                                    if (onPanicSent) {
                                        console.log('Calling onPanicSent callback.');
                                        onPanicSent();
                                    }
                                } catch (error) {
                                    console.error('Error sending panic alert:', error);
                                    Alert.alert('Error', 'Failed to send panic alert. Please try again.');
                                } finally {
                                    console.log('Panic alert process finished. Loading set to false.');
                                    setLoading(false);
                                }
                            },
                            (error) => {
                                console.error('Geolocation error during panic:', error);
                                setLoading(false);
                                Alert.alert('Location Error', 'Could not get your current location. Please ensure location services are enabled.');
                            },
                            { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
                        );
                    },
                    style: 'destructive',
                },
            ],
            { cancelable: false }
        );
    };

    const requestLocationPermission = async () => {
        try {
            const result = await request(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
            return result === RESULTS.GRANTED;
        } catch (err) {
            console.warn(err);
            return false;
        }
    };

    return (
        <Portal>
            <Animated.View style={[styles.fabContainer, { transform: [{ scale: scaleAnim }] }]}>
                <FAB
                    style={styles.fab}
                    icon="bell-alert"
                    color="#FFFFFF"
                    theme={{ colors: { accent: theme.colors.error } }}
                    onPress={handlePanicPress}
                    loading={loading}
                    disabled={loading}
                    large // Make the FAB larger
                />
            </Animated.View>
        </Portal>
    );
};

const styles = StyleSheet.create({
    fabContainer: {
        position: 'absolute',
        right: 30,
        bottom: 30,
    },
    fab: {
        // The background color is set via the theme prop on the component
    },
});

export default PanicButton;
