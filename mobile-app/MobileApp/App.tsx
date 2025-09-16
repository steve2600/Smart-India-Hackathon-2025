import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import {
    Provider as PaperProvider,
    DefaultTheme,
} from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SignupScreen from './src/screens/SignupScreen';
import HomeScreen from './src/screens/HomeScreen';
import TouristSearchScreen from './src/screens/TouristSearchScreen'; // Import the new screen
import './src/i18n';
// LanguageSwitcher will be moved to individual screens if needed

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

// Define the RootStackParamList for type checking
type RootStackParamList = {
  Signup: undefined;
  Home: { touristId: string };
  TouristSearch: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function App(): React.JSX.Element {
    // State for touristId and isSignedUp will be managed within SignupScreen and HomeScreen
    // and passed via navigation params or context if needed.

    return (
        <PaperProvider theme={theme}>
            <NavigationContainer>
                <Stack.Navigator initialRouteName="Signup"> {/* Always start at Signup for initial flow */}
                    <Stack.Screen name="Signup" options={{ headerShown: false }}>
                        {(props) => <SignupScreen {...props} />} // Pass navigation props
                    </Stack.Screen>
                    <Stack.Screen name="Home" options={{ headerShown: false }}>
                        {(props) => <HomeScreen {...props} touristId={props.route.params?.touristId || ''} />} // Pass touristId from route params
                    </Stack.Screen>
                    <Stack.Screen name="TouristSearch" options={{ headerShown: false }}>
                        {(props) => <TouristSearchScreen {...props} />} // New TouristSearchScreen
                    </Stack.Screen>
                </Stack.Navigator>
            </NavigationContainer>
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
