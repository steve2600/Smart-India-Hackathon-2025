import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform, StatusBar, Animated } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { TextInput, Button, Card, Title, Paragraph, Surface, Appbar } from 'react-native-paper'; // Added Appbar
import { registerTourist } from '../services/api';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
import LanguageSwitcher from '../components/LanguageSwitcher'; // Import LanguageSwitcher

// Removed SignupScreenProps interface as onSignupSuccess is no longer a prop

const SignupScreen: React.FC = () => { // Removed onSignupSuccess from props
    const { t } = useTranslation();
    const navigation = useNavigation(); // Initialize useNavigation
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
            Alert.alert(t('signup.incomplete_form_title'), t('signup.incomplete_form_message'));
            return;
        }

        setLoading(true);
        try {
            const tripDaysNum = parseInt(tripDays, 10);
            if (isNaN(tripDaysNum) || tripDaysNum <= 0) {
                Alert.alert(t('signup.invalid_input_title'), t('signup.invalid_input_message'));
                setLoading(false);
                return;
            }

            const trip_start_date = Date.now();
            const trip_end_date = trip_start_date + tripDaysNum * 24 * 60 * 60 * 1000;

            const data = await registerTourist(name, passportAadhaar, emergencyContact, tripItinerary, trip_start_date, trip_end_date);
            Alert.alert(t('signup.registration_successful_title'), t('signup.registration_successful_message'));
            // Navigate to Home screen with touristId
            navigation.navigate('Home', { touristId: data.touristId });
        } catch (error: any) {
            Alert.alert(t('signup.registration_failed_title'), error.message || t('signup.registration_failed_message'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1F2937" />
            
            <Appbar.Header>
                <Appbar.Content title={t('signup.appbar_title')} />
                <LanguageSwitcher />
            </Appbar.Header>

            <Animated.View style={[
                styles.content,
                {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                }
            ]}>
                <Surface style={styles.mainCard} elevation={8}>
                    <View style={styles.welcomeSection}>
                        <Title style={styles.welcomeTitle}>{t('signup.welcome_title')}</Title>
                        <Paragraph style={styles.welcomeText}>
                            {t('signup.welcome_message')}
                        </Paragraph>
                    </View>

                    <View style={styles.formSection}>
                        <TextInput
                            label={t('signup.full_name_label')}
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
                            label={t('signup.passport_aadhaar_label')}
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
                            label={t('signup.emergency_contact_label')}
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
                            label={t('signup.trip_itinerary_label')}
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
                            label={t('signup.trip_days_label')}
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
                            {loading ? t('signup.creating_profile_button') : t('signup.register_now_button')}
                        </Button>
                        
                        <View style={styles.securityNote}>
                            <Paragraph style={styles.securityText}>
                                {t('signup.security_note')}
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