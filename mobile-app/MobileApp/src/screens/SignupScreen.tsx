import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Card, Title, Paragraph } from 'react-native-paper';
import { registerTourist } from '../services/api';

interface SignupScreenProps {
    onSignupSuccess: (touristId: string) => void;
}

const SignupScreen: React.FC<SignupScreenProps> = ({ onSignupSuccess }) => {
    const [name, setName] = useState('');
    const [passportAadhaar, setPassportAadhaar] = useState('');
    const [emergencyContact, setEmergencyContact] = useState('');
    const [tripItinerary, setTripItinerary] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async () => {
        if (!name || !passportAadhaar || !emergencyContact || !tripItinerary) {
            Alert.alert('Incomplete Form', 'Please fill in all fields to ensure your safety.');
            return;
        }

        setLoading(true);
        try {
            const data = await registerTourist(name, passportAadhaar, emergencyContact, tripItinerary);
            Alert.alert('Registration Successful!', 'Welcome! Your unique ID is ready.');
            onSignupSuccess(data.touristId);
        } catch (error: any) {
            Alert.alert('Registration Failed', error.message || 'An unknown error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.title}>Create Your Safety Profile</Title>
                    <Paragraph style={styles.paragraph}>
                        Register yourself to enable safety features like panic alerts and location tracking.
                    </Paragraph>
                    <TextInput
                        label="Full Name"
                        value={name}
                        onChangeText={setName}
                        mode="outlined"
                        style={styles.input}
                        left={<TextInput.Icon name="account" />}
                    />
                    <TextInput
                        label="Passport or Aadhaar No."
                        value={passportAadhaar}
                        onChangeText={setPassportAadhaar}
                        mode="outlined"
                        style={styles.input}
                        left={<TextInput.Icon name="card-account-details" />}
                    />
                    <TextInput
                        label="Emergency Contact Number"
                        value={emergencyContact}
                        onChangeText={setEmergencyContact}
                        mode="outlined"
                        style={styles.input}
                        keyboardType="phone-pad"
                        left={<TextInput.Icon name="phone" />}
                    />
                    <TextInput
                        label="Trip Itinerary (e.g., Delhi-Agra)"
                        value={tripItinerary}
                        onChangeText={setTripItinerary}
                        mode="outlined"
                        style={styles.input}
                        multiline
                        numberOfLines={3}
                        left={<TextInput.Icon name="map-marker-path" />}
                    />
                    <Button
                        mode="contained"
                        onPress={handleSignup}
                        loading={loading}
                        disabled={loading}
                        style={styles.button}
                        icon="account-plus"
                    >
                        Register Now
                    </Button>
                </Card.Content>
            </Card>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 16,
    },
    card: {
        elevation: 4,
    },
    title: {
        textAlign: 'center',
        fontSize: 24,
        marginBottom: 8,
    },
    paragraph: {
        textAlign: 'center',
        marginBottom: 24,
    },
    input: {
        marginBottom: 12,
    },
    button: {
        marginTop: 16,
        paddingVertical: 8,
    },
});

export default SignupScreen;
