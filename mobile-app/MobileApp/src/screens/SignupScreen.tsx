import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform, StatusBar, Animated } from 'react-native';
import { TextInput, Button, Card, Title, Paragraph, Surface } from 'react-native-paper';
import { registerTourist } from '../services/api';

interface SignupScreenProps {
    onSignupSuccess: (touristId: string) => void;
}

const SignupScreen: React.FC<SignupScreenProps> = ({ onSignupSuccess }) => {
    const [name, setName] = useState('');
    const [passportAadhaar, setPassportAadhaar] = useState('');
    const [emergencyContact, setEmergencyContact] = useState('');
    const [tripItinerary, setTripItinerary] = useState('');
    const [tripDays, setTripDays] = useState('');
    const [loading, setLoading] = useState(false);

    // Animation values
    const fadeAnim = new Animated.Value(0);
    const slideAnim = new Animated.Value(50);

    React.useEffect(() => {
        // Fade in animation
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
        }).start();

        // Slide up animation
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, []);

    const handleSignup = async () => {
        if (!name || !passportAadhaar || !emergencyContact || !tripItinerary || !tripDays) {
            Alert.alert('⚠️ Incomplete Form', 'Please fill in all fields to ensure your safety.');
            return;
        }

        setLoading(true);
        try {
            const tripDaysNum = parseInt(tripDays, 10);
            if (isNaN(tripDaysNum) || tripDaysNum <= 0) {
                Alert.alert('Invalid Input', 'Please enter a valid number of days for your trip.');
                setLoading(false);
                return;
            }

            const trip_start_date = Date.now();
            const trip_end_date = trip_start_date + tripDaysNum * 24 * 60 * 60 * 1000;

            const data = await registerTourist(name, passportAadhaar, emergencyContact, tripItinerary, trip_start_date, trip_end_date);
            Alert.alert('✅ Registration Successful!', 'Welcome! Your unique ID is ready.');
            onSignupSuccess(data.touristId);
        } catch (error: any) {
            Alert.alert('❌ Registration Failed', error.message || 'An unknown error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1F2937" />
            
            <View style={styles.header}>
                <Title style={styles.headerTitle}>SafeTravel</Title>
                <Paragraph style={styles.headerSubtitle}>Create Your Safety Profile</Paragraph>
            </View>

            <Animated.View style={[
                styles.content,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                }
            ]}>
                <Surface style={styles.mainCard} elevation={8}>
                    <View style={styles.welcomeSection}>
                        <Title style={styles.welcomeTitle}>🛡️ Get Started</Title>
                        <Paragraph style={styles.welcomeText}>
                            Register yourself to enable safety features like panic alerts and real-time location tracking.
                        </Paragraph>
                    </View>

                    <View style={styles.formSection}>
                        <TextInput
                            label="Full Name"
                            value={name}
                            onChangeText={setName}
                            mode="outlined"
                            style={styles.input}
                            left={<TextInput.Icon icon="account" />}
                            outlineColor="#E5E7EB"
                            activeOutlineColor="#6366F1"
                            theme={{
                                colors: {
                                    background: '#F9FAFB'
                                }
                            }}
                        />
                        
                        <TextInput
                            label="Passport or Aadhaar No."
                            value={passportAadhaar}
                            onChangeText={setPassportAadhaar}
                            mode="outlined"
                            style={styles.input}
                            left={<TextInput.Icon icon="card-account-details" />}
                            outlineColor="#E5E7EB"
                            activeOutlineColor="#6366F1"
                            theme={{
                                colors: {
                                    background: '#F9FAFB'
                                }
                            }}
                        />
                        
                        <TextInput
                            label="Emergency Contact Number"
                            value={emergencyContact}
                            onChangeText={setEmergencyContact}
                            mode="outlined"
                            style={styles.input}
                            keyboardType="phone-pad"
                            left={<TextInput.Icon icon="phone" />}
                            outlineColor="#E5E7EB"
                            activeOutlineColor="#6366F1"
                            theme={{
                                colors: {
                                    background: '#F9FAFB'
                                }
                            }}
                        />
                        
                        <TextInput
                            label="Trip Itinerary (e.g., Delhi-Agra)"
                            value={tripItinerary}
                            onChangeText={setTripItinerary}
                            mode="outlined"
                            style={[styles.input, styles.textArea]}
                            multiline
                            numberOfLines={3}
                            left={<TextInput.Icon icon="map-marker-path" />}
                            outlineColor="#E5E7EB"
                            activeOutlineColor="#6366F1"
                            theme={{
                                colors: {
                                    background: '#F9FAFB'
                                }
                            }}
                        />
                        
                        <TextInput
                            label="Number of Days for Trip"
                            value={tripDays}
                            onChangeText={setTripDays}
                            mode="outlined"
                            style={styles.input}
                            keyboardType="numeric"
                            left={<TextInput.Icon icon="calendar-range" />}
                            outlineColor="#E5E7EB"
                            activeOutlineColor="#6366F1"
                            theme={{
                                colors: {
                                    background: '#F9FAFB'
                                }
                            }}
                        />
                    </View>

                    <View style={styles.buttonSection}>
                        <Button
                            mode="contained"
                            onPress={handleSignup}
                            loading={loading}
                            disabled={loading}
                            style={styles.registerButton}
                            labelStyle={styles.registerButtonText}
                            contentStyle={styles.registerButtonContent}
                            icon="account-plus"
                        >
                            {loading ? 'Creating Profile...' : 'Register Now'}
                        </Button>
                        
                        <View style={styles.securityNote}>
                            <Paragraph style={styles.securityText}>
                                🔒 Your data is encrypted and secure
                            </Paragraph>
                        </View>
                    </View>
                </Surface>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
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
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#D1D5DB',
        textAlign: 'center',
        fontWeight: '400',
    },
    scrollContainer: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 40,
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 24,
    },
    mainCard: {
        borderRadius: 24,
        paddingVertical: 20,
        paddingHorizontal: 24,
        backgroundColor: '#FFFFFF',
    },
    welcomeSection: {
        alignItems: 'center',
        marginBottom: 20,
    },
    welcomeTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 12,
        textAlign: 'center',
    },
    welcomeText: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 8,
    },
    formSection: {
        marginBottom: 20,
    },
    input: {
        marginBottom: 16,
        backgroundColor: '#F9FAFB',
    },
    textArea: {
        minHeight: 80,
    },
    buttonSection: {
        alignItems: 'center',
    },
    registerButton: {
        borderRadius: 16,
        backgroundColor: '#6366F1',
        width: '100%',
        marginBottom: 16,
    },
    registerButtonContent: {
        paddingVertical: 12,
    },
    registerButtonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    securityNote: {
        alignItems: 'center',
        paddingTop: 8,
    },
    securityText: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
    },
});

export default SignupScreen;