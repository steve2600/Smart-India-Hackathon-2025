import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import {
    Card,
    Title,
    Paragraph,
    Text,
    Button,
    ActivityIndicator,
    useTheme,
} from 'react-native-paper';
import Geolocation from 'react-native-geolocation-service';
import { request, PERMISSIONS } from 'react-native-permissions';
import { updateLocation } from '../services/api';
import PanicButton from '../components/PanicButton';

interface HomeScreenProps {
    touristId: string;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ touristId }) => {
    const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const theme = useTheme();

    useEffect(() => {
        const requestAndTrack = async () => {
            try {
                const result = await request(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
                if (result === 'granted') {
                    Geolocation.watchPosition(
                        async (position) => {
                            const { latitude, longitude } = position.coords;
                            setLocation({ latitude, longitude });
                            setError(null);
                            if (isLoading) setIsLoading(false);

                            try {
                                const response = await updateLocation(touristId, latitude, longitude);
                                if (response && response.notification) {
                                    Alert.alert('Geo-fence Alert', response.notification);
                                }
                            } catch (apiError) {
                                console.error('Error sending location update:', apiError);
                            }
                        },
                        (e) => {
                            setError('Could not get your location. Ensure GPS is enabled.');
                            setIsLoading(false);
                            console.error(e);
                        },
                        // Reverted to original, more frequent update settings
                        { enableHighAccuracy: true, distanceFilter: 10, interval: 5000, fastestInterval: 2000 }
                    );
                } else {
                    setError('Location permission is required for safety monitoring.');
                    setIsLoading(false);
                }
            } catch (err) {
                setError('Failed to request location permission.');
                setIsLoading(false);
                console.warn(err);
            }
        };

        requestAndTrack();

        // Cleanup function to stop watching position
        return () => {
            Geolocation.stopObserving();
        };
    }, [touristId, isLoading]);

    const handleShareLocation = () => {
        Alert.alert(
            'Share Your Safety ID',
            `Share this ID with family or law enforcement. They can use it on the public dashboard to see your status.\n\nYour ID: ${touristId}`,
            [{ text: 'OK' }]
        );
    };

    const renderLocationContent = () => {
        if (isLoading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator animating={true} size="large" />
                    <Paragraph style={styles.statusText}>Awaiting GPS signal...</Paragraph>
                </View>
            );
        }

        if (error) {
            return <Paragraph style={{ color: theme.colors.error, textAlign: 'center' }}>{error}</Paragraph>;
        }

        if (location) {
            return (
                <View>
                    <Paragraph style={styles.statusText}>Location is being actively monitored.</Paragraph>
                    <Text style={styles.coords}>{`Lat: ${location.latitude.toFixed(4)}, Lon: ${location.longitude.toFixed(4)}`}</Text>
                </View>
            );
        }

        return null; // Should not happen if logic is correct
    };

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.title}>Live Location Status</Title>
                    {renderLocationContent()}
                </Card.Content>
                <Card.Actions>
                    <Button icon="share-variant" onPress={handleShareLocation}>
                        Share Safety ID
                    </Button>
                </Card.Actions>
            </Card>

            <PanicButton touristId={touristId} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    card: {
        elevation: 4,
    },
    title: {
        textAlign: 'center',
        marginBottom: 16,
    },
    loadingContainer: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    statusText: {
        textAlign: 'center',
        fontSize: 16,
        marginTop: 8,
    },
    coords: {
        textAlign: 'center',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 4,
    },
});

export default HomeScreen;
