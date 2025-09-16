import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import TouristList from './components/TouristList';
import MapComponent from './components/MapComponent';
import AddZoneForm from './components/AddZoneForm';
import ZoneManagementDialog from './components/ZoneManagementDialog'; // Import ZoneManagementDialog
import AnalyticsDashboard from './components/AnalyticsDashboard'; // Import AnalyticsDashboard
import { fetchTourists, fetchPanicAlerts, fetchGeoFencingZones, Tourist, PanicAlert, GeoFencingZone } from './services/api';
import {
    AppBar,
    Box,
    CircularProgress,
    Container,
    CssBaseline,
    Toolbar,
    Typography,
    Alert as MuiAlert,
    Button,
    Select,
    MenuItem
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import SecurityIcon from '@mui/icons-material/Security';
import AddLocationAltIcon from '@mui/icons-material/AddLocationAlt';
import SettingsIcon from '@mui/icons-material/Settings'; // Icon for manage zones button
import AnalyticsIcon from '@mui/icons-material/Analytics'; // New import for Analytics button

// A simple theme for a modern look
const theme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#1976d2',
        },
        secondary: {
            main: '#dc004e',
        },
        background: {
            default: '#f4f7f6',
            paper: '#ffffff',
        },
    },
    typography: {
        fontFamily: '"Inter", sans-serif',
    },
});

function App() {
    const { t, i18n } = useTranslation();
    const [showAnalytics, setShowAnalytics] = useState(false); // New state for analytics view
    const [tourists, setTourists] = useState<Tourist[]>([]);
    const [panicAlerts, setPanicAlerts] = useState<PanicAlert[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedTouristLocation, setSelectedTouristLocation] = useState<[number, number] | null>(null);
    const [selectedTouristId, setSelectedTouristId] = useState<string | null>(null);
    const [geoFencingZones, setGeoFencingZones] = useState<GeoFencingZone[]>([]);
    const [selectedZoneLocation, setSelectedZoneLocation] = useState<[number, number] | null>(null);
    const [openAddZoneDialog, setOpenAddZoneDialog] = useState(false);
    const [openManageZonesDialog, setOpenManageZonesDialog] = useState(false); // State for manage zones dialog

    const handleViewTouristOnMap = (latitude: number, longitude: number) => {
        setSelectedTouristLocation([latitude, longitude]);
    };

    const handleViewZoneOnMap = (latitude: number, longitude: number) => {
        setSelectedZoneLocation([latitude, longitude]);
    };

    const handleMarkerClick = (touristId: string) => {
        setSelectedTouristId(touristId);
    };

    const handleClearSelection = () => {
        setSelectedTouristId(null);
    };

    const refreshData = async () => {
        try {
            const [touristsData, alertsData, zonesData] = await Promise.all([
                fetchTourists(),
                fetchPanicAlerts(),
                fetchGeoFencingZones(),
            ]);
            setTourists(touristsData);
            setPanicAlerts(alertsData);
            setGeoFencingZones(zonesData);
            setError(null);
        } catch (err: any) {
            console.error("Data fetch failed:", err);
            setError('Failed to fetch data. Please ensure the backend server is running and accessible.');
        }
    };

    useEffect(() => {
        setLoading(true);
        refreshData().finally(() => setLoading(false));

        // Set up polling
        const interval = setInterval(refreshData, 10000);

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, []);

    const handleOpenAddZoneDialog = () => {
        setOpenAddZoneDialog(true);
    };

    const handleCloseAddZoneDialog = () => {
        setOpenAddZoneDialog(false);
    };

    const handleZoneAdded = () => {
        refreshData();
    };

    // Removed handleZoneDeleted as it's no longer passed to MapComponent
    // const handleZoneDeleted = () => {
    //     refreshData();
    // };

    const handleOpenManageZonesDialog = () => {
        setOpenManageZonesDialog(true);
    };

    const handleCloseManageZonesDialog = () => {
        setOpenManageZonesDialog(false);
    };

    const handleZonesUpdated = () => { // Callback for any update from ZoneManagementDialog
        refreshData();
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ display: 'flex' }}>
                <AppBar position="absolute">
                    <Toolbar>
                        <SecurityIcon sx={{ mr: 2 }} />
                        <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1 }}>
                            {t('dashboard_title')}
                        </Typography>
                        <Select
                            value={i18n.language}
                            onChange={(e) => i18n.changeLanguage(e.target.value)}
                            variant="standard"
                            disableUnderline
                            sx={{ color: 'white', '.MuiSvgIcon-root': { color: 'white' }, mr: 2 }}
                        >
                            <MenuItem value="en">EN</MenuItem>
                            <MenuItem value="hi">HI</MenuItem>
                            <MenuItem value="as">AS</MenuItem>
                            <MenuItem value="bn">BN</MenuItem>
                            <MenuItem value="mni">MNI</MenuItem>
                            <MenuItem value="lus">LUS</MenuItem>
                            <MenuItem value="brx">BRX</MenuItem>
                        </Select>
                        <Button
                            color="inherit"
                            startIcon={<AddLocationAltIcon />}
                            onClick={handleOpenAddZoneDialog}
                            sx={{ mr: 1 }}
                        >
                            {t('add_zone')}
                        </Button>
                        <Button
                            color="inherit"
                            startIcon={<SettingsIcon />}
                            onClick={handleOpenManageZonesDialog}
                        >
                            {t('manage_zones')}
                        </Button>
                        <Button
                            color="inherit"
                            startIcon={<AnalyticsIcon />}
                            onClick={() => setShowAnalytics(!showAnalytics)}
                        >
                            {t('analytics')}
                        </Button>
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
                        {showAnalytics ? (
                            <AnalyticsDashboard />
                        ) : loading ? (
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
                                height: { md: 'calc(100vh - 64px - 64px)' }
                            }}>
                                <Box sx={{ overflow: 'auto' }}>
                                    <TouristList tourists={tourists} onViewOnMap={handleViewTouristOnMap} selectedTouristId={selectedTouristId} onClearSelection={handleClearSelection} onRefreshTourists={refreshData} />
                                </Box>
                                <Box>
                                    <MapComponent
                                        alerts={panicAlerts}
                                        tourists={tourists}
                                        geoFencingZones={geoFencingZones}
                                        selectedTouristLocation={selectedTouristLocation}
                                        selectedZoneLocation={selectedZoneLocation}
                                        onFlyToComplete={() => { setSelectedTouristLocation(null); setSelectedZoneLocation(null); }}
                                        onMarkerClick={handleMarkerClick}
                                        onZoneClick={handleViewZoneOnMap}
                                        // onZoneDeleted={handleZoneDeleted} // Removed prop
                                    />
                                </Box>
                            </Box>
                        )}
                    </Container>
                </Box>
            </Box>
            <AddZoneForm
                open={openAddZoneDialog}
                onClose={handleCloseAddZoneDialog}
                onZoneAdded={handleZoneAdded}
            />
            <ZoneManagementDialog
                open={openManageZonesDialog}
                onClose={handleCloseManageZonesDialog}
                onZonesUpdated={handleZonesUpdated}
            />
        </ThemeProvider>
    );
}

export default App;
