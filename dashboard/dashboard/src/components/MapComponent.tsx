import React from 'react';
import { PanicAlert, Tourist } from '../services/api';
import { Paper, Typography } from '@mui/material';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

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
}


const MapComponent: React.FC<MapComponentProps> = ({ alerts, tourists }) => {
    const defaultCenter: [number, number] = [28.6139, 77.2090]; // Default to Delhi, India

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

    return (
        <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Typography component="h2" variant="h6" color="primary" gutterBottom>
                Live Map
            </Typography>
            <MapContainer center={defaultCenter} zoom={5} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {tourists.map((tourist) => (
                    tourist.latitude && tourist.longitude && (
                        <Marker key={tourist.id} position={[tourist.latitude, tourist.longitude]} icon={getIcon(tourist.status)}>
                            <Popup>
                                <b>{tourist.name}</b><br />
                                Status: {tourist.status}<br />
                                Last Update: {new Date(tourist.last_location_update).toLocaleString()}
                            </Popup>
                        </Marker>
                    )
                ))}
                {alerts.map((alert) => (
                    <Marker key={`panic-${alert.id}`} position={[alert.latitude, alert.longitude]} icon={iconPanic}>
                        <Popup>
                            <b>Panic Alert!</b><br />
                            Tourist: {alert.tourist_name}<br />
                            Time: {new Date(alert.timestamp).toLocaleString()}
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </Paper>
    );
};

export default MapComponent;
