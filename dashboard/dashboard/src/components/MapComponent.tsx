import React from 'react';
import { PanicAlert, Tourist, GeoFencingZone } from '../services/api'; // Removed deleteZone
import { Paper, Typography } from '@mui/material'; // Removed Button
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { HeatmapLayerFactory } from '@vgrid/react-leaflet-heatmap-layer';

const HeatmapLayer = HeatmapLayerFactory<[number, number, number]>();

// Custom icons for different tourist statuses
const iconSafe = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const iconFlagged = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const iconAlert = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const iconPanic = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const iconZoneAlert = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const iconSpeedAnomaly = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-black.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});


interface MapComponentProps {
    alerts: PanicAlert[];
    tourists: Tourist[];
    geoFencingZones: GeoFencingZone[];
    selectedTouristLocation: [number, number] | null;
    selectedZoneLocation: [number, number] | null;
    onFlyToComplete: () => void;
    onMarkerClick: (touristId: string) => void;
    onZoneClick: (latitude: number, longitude: number) => void;
    // onZoneDeleted: () => void; // Removed prop
}

const MapComponent: React.FC<MapComponentProps> = ({ alerts, tourists, geoFencingZones, selectedTouristLocation, selectedZoneLocation, onFlyToComplete, onMarkerClick, onZoneClick }) => { // Removed onZoneDeleted from destructuring
    const defaultCenter: [number, number] = [28.6139, 77.2090]; // Default to Delhi, India
    const mapRef = React.useRef<L.Map | null>(null);

    // This effect handles map resizing
    React.useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        const resizeObserver = new ResizeObserver(() => {
            map.invalidateSize();
        });

        const container = map.getContainer();
        resizeObserver.observe(container);

        return () => {
            resizeObserver.unobserve(container);
        };
    }, []);

    const MapUpdater = () => {
        const map = useMap();
        const lastFlownLocationRef = React.useRef<[number, number] | null>(null);

        React.useEffect(() => {
            let targetLocation: [number, number] | null = null;
            if (selectedZoneLocation) {
                targetLocation = selectedZoneLocation;
            } else if (selectedTouristLocation) {
                targetLocation = selectedTouristLocation;
            }

            if (targetLocation &&
                (
                    !lastFlownLocationRef.current ||
                    lastFlownLocationRef.current[0] !== targetLocation[0] ||
                    lastFlownLocationRef.current[1] !== targetLocation[1]
                )
            ) {
                map.flyTo(targetLocation, 17); // Zoom level 17 for zones
                lastFlownLocationRef.current = targetLocation;
                onFlyToComplete();
            }
        }, [selectedTouristLocation, selectedZoneLocation, map, onFlyToComplete]);

        return null;
    };

    const getIcon = (status: string) => {
        switch (status) {
            case 'Safe':
                return iconSafe;
            case 'Flagged':
                return iconFlagged;
            case 'Alert':
                return iconAlert;
            case 'Zone Alert':
                return iconZoneAlert;
            case 'Speed Anomaly':
                return iconSpeedAnomaly;
            case 'Panic':
                return iconPanic;
            default:
                return iconSafe;
        }
    };

    const heatmapPoints = React.useMemo(() => {
        return tourists
            .filter(tourist => tourist.latitude && tourist.longitude)
            .map(tourist => [tourist.latitude!, tourist.longitude!, 1] as [number, number, number]);
    }, [tourists]);

    // Removed handleDeleteZone function

    return (
        <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Typography component="h2" variant="h6" color="primary" gutterBottom>
                Live Map
            </Typography>
            <MapContainer
                center={defaultCenter}
                zoom={5}
                style={{ height: '100%', width: '100%' }}
                whenReady={() => {
                    if (mapRef.current) {
                        mapRef.current.invalidateSize();
                    }
                }}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <MapUpdater />
                <HeatmapLayer
                    points={heatmapPoints}
                    longitudeExtractor={(m: [number, number, number]) => m[1]}
                    latitudeExtractor={(m: [number, number, number]) => m[0]}
                    intensityExtractor={(m: [number, number, number]) => m[2]}
                    radius={20}
                    blur={15}
                    maxZoom={11}
                />
                <MarkerClusterGroup chunkedLoading>
                    {tourists.map((tourist) => (
                        tourist.latitude && tourist.longitude && (
                            <Marker key={tourist.id} position={[tourist.latitude, tourist.longitude]} icon={getIcon(tourist.status)} eventHandlers={{
                                click: () => {
                                    onMarkerClick(tourist.id);
                                },
                            }}>
                                <Popup>
                                    <b>{tourist.name}</b><br />
                                    Status: {tourist.status}<br />
                                    Last Update: {new Date(tourist.last_location_update).toLocaleString()}
                                </Popup>
                            </Marker>
                        )
                    ))}
                </MarkerClusterGroup>
                {geoFencingZones.map((zone) => (
                    <Circle
                        key={`geofence-zone-${zone.id}`}
                        center={[zone.latitude, zone.longitude]}
                        radius={zone.radius} // Radius in meters
                        color={zone.color || 'blue'} // Use zone color or default to blue
                        fillColor={zone.color || 'blue'}
                        fillOpacity={0.2}
                        eventHandlers={{
                            click: () => {
                                onZoneClick(zone.latitude, zone.longitude);
                            },
                        }}
                    >
                        <Popup>
                            <b>{zone.name}</b><br />
                            Type: {zone.type}<br />
                            Radius: {zone.radius}m<br />
                            {zone.alert_message && `Alert: ${zone.alert_message}`}<br />
                            {/* Removed Delete Zone Button */}
                        </Popup>
                    </Circle>
                ))}
                {alerts.map((alert) => (
                    <Circle
                        key={`panic-circle-${alert.id}`}
                        center={[alert.latitude, alert.longitude]}
                        radius={500} // 500 meters radius for the alert zone
                        color="red"
                        fillColor="#f03"
                        fillOpacity={0.5}
                    >
                        <Popup>
                            <b>Panic Alert!</b><br />
                            Tourist: {alert.tourist_name}<br />
                            Time: {new Date(alert.timestamp).toLocaleString()}
                        </Popup>
                    </Circle>
                ))}
            </MapContainer>
        </Paper>
    );
};

export default MapComponent;