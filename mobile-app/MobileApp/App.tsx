import React, { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import {
    Provider as PaperProvider,
    DefaultTheme,
    Appbar,
} from 'react-native-paper';
import SignupScreen from './src/screens/SignupScreen';
import HomeScreen from './src/screens/HomeScreen';
import './src/i18n';
import LanguageSwitcher from './src/components/LanguageSwitcher';

// Define a modern theme
const theme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        primary: '#6200ee',
        accent: '#03dac4',
        background: '#f6f6f6',
        surface: '#ffffff',
        text: '#000000',
        placeholder: '#6e6e6e',
        error: '#B00020',
    },
};

function App(): React.JSX.Element {
    const [touristId, setTouristId] = useState<string | null>(null);
    const [isSignedUp, setIsSignedUp] = useState(false);

    const handleSignupSuccess = (id: string) => {
        setTouristId(id);
        setIsSignedUp(true);
    };

    const handleLogout = () => {
        setTouristId(null);
        setIsSignedUp(false);
    }

    return (
        <PaperProvider theme={theme}>
            <SafeAreaView style={styles.container}>
                <Appbar.Header>
                    <Appbar.Content title="Tourist Safety Shield" />
                    <LanguageSwitcher />
                    {isSignedUp && <Appbar.Action icon="logout" onPress={handleLogout} />}
                </Appbar.Header>
                {isSignedUp && touristId ? (
                    <HomeScreen touristId={touristId} />
                ) : (
                    <SignupScreen onSignupSuccess={handleSignupSuccess} />
                )}
            </SafeAreaView>
        </PaperProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
});

export default App;
