import React, { useEffect, useState } from 'react';
import TouristList from './components/TouristList';
import MapComponent from './components/MapComponent';
import { fetchTourists, fetchPanicAlerts, Tourist, PanicAlert } from './services/api';
import {
    AppBar,
    Box,
    CircularProgress,
    Container,
    CssBaseline,
    Toolbar,
    Typography,
    Alert as MuiAlert
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import SecurityIcon from '@mui/icons-material/Security';

// A simple theme for a modern look
const theme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#1976d2', // A standard blue
        },
        secondary: {
            main: '#dc004e', // A standard pink
        },
        background: {
            default: '#f4f7f6',
            paper: '#ffffff',
        },
    },
    typography: {
        fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
    },
});

function App() {
    const [tourists, setTourists] = useState<Tourist[]>([]);
    const [panicAlerts, setPanicAlerts] = useState<PanicAlert[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Function for the initial data fetch
        const initialFetch = async () => {
            try {
                const [touristsData, alertsData] = await Promise.all([
                    fetchTourists(),
                    fetchPanicAlerts(),
                ]);
                setTourists(touristsData);
                setPanicAlerts(alertsData);
                setError(null); // Clear any previous errors
            } catch (err: any) {
                console.error("Initial data fetch failed:", err);
                setError('Failed to fetch data. Please ensure the backend server is running and accessible.');
            } finally {
                // This is guaranteed to run and will stop the initial spinner
                setLoading(false);
            }
        };

        initialFetch();

        // Set up polling for subsequent updates
        const interval = setInterval(async () => {
            try {
                const [touristsData, alertsData] = await Promise.all([
                    fetchTourists(),
                    fetchPanicAlerts(),
                ]);
                setTourists(touristsData);
                setPanicAlerts(alertsData);
                setError(null); // Clear error on successful poll
            } catch (err: any) {
                console.error("Polling failed:", err);
                // If polling fails, we can set an error but we don't want to show the main loader again
                setError('Failed to update data. The backend may be temporarily unavailable.');
            }
        }, 10000);

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, []); // Empty dependency array ensures this effect runs only once

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ display: 'flex' }}>
                <AppBar position="absolute">
                    <Toolbar>
                        <SecurityIcon sx={{ mr: 2 }} />
                        <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>
                            Smart Tourist Safety Dashboard
                        </Typography>
                    </Toolbar>
                </AppBar>
                <Box
                    component="main"
                    sx={{
                        backgroundColor: (theme) => theme.palette.background.default,
                        flexGrow: 1,
                        height: '100vh',
                        overflow: 'auto',
                    }}
                >
                    <Toolbar />
                    <Container maxWidth={false} sx={{ mt: 4, mb: 4 }}>
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                                <CircularProgress />
                            </Box>
                        ) : error ? (
                            <MuiAlert severity="error" sx={{ mt: 2 }}>{error}</MuiAlert>
                        ) : (
                            <Box sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', md: '50% 1fr' },
                                gap: 3,
                                width: '100%',
                                // Set a height for the grid that accounts for the app bar and container margins
                                height: { md: 'calc(100vh - 64px - 64px)' }
                            }}>
                                <Box sx={{ overflow: 'auto' }}> {/* Make tourist list scrollable */}
                                    <TouristList tourists={tourists} />
                                </Box>
                                <Box> {/* Map container will stretch automatically */}
                                    <MapComponent alerts={panicAlerts} tourists={tourists} />
                                </Box>
                            </Box>
                        )}
                    </Container>
                </Box>
            </Box>
        </ThemeProvider>
    );
}

export default App;