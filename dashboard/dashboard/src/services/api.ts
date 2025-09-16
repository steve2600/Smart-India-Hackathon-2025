const API_BASE_URL = 'http://10.98.24.57:3002/api'; // Replace with your backend URL

export interface Tourist {
    id: string;
    name: string;
    status: string;
    emergency_contact: string;
    last_location_update: number;
    latitude?: number;
    longitude?: number;
    safety_score?: number;
    passport_aadhaar?: string;
    trip_itinerary?: string;
    trip_start_date?: number;
    trip_end_date?: number;
}

export interface PanicAlert {
    id: number;
    tourist_id: string;
    tourist_name: string;
    latitude: number;
    longitude: number;
    timestamp: number;
}

export const fetchTourists = async (): Promise<Tourist[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/tourists`);
        if (!response.ok) {
            throw new Error('Failed to fetch tourists');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching tourists:', error);
        throw error;
    }
};

export const fetchPanicAlerts = async (): Promise<PanicAlert[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/panic-alerts`);
        if (!response.ok) {
            throw new Error('Failed to fetch panic alerts');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching panic alerts:', error);
        throw error;
    }
};

export const extendTrip = async (touristId: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/tourists/${touristId}/extend-trip`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        if (!response.ok) {
            throw new Error('Failed to extend trip duration');
        }
        return response.json();
    } catch (error) {
        console.error('Error extending trip duration:', error);
        throw error;
    }
};

export const reduceTrip = async (touristId: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/tourists/${touristId}/reduce-trip`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });
        if (!response.ok) {
            throw new Error('Failed to reduce trip duration');
        }
        return response.json();
    } catch (error) {
        console.error('Error reducing trip duration:', error);
        throw error;
    }
};

export interface GeoFencingZone {
    id: string;
    name: string;
    type: string; // e.g., 'restricted', 'high-risk', 'safe'
    latitude: number;
    longitude: number;
    radius: number; // in meters
    color?: string;
    alert_message?: string;
}

export const fetchGeoFencingZones = async (): Promise<GeoFencingZone[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/geofencing-zones`);
        if (!response.ok) {
            throw new Error('Failed to fetch geo-fencing zones');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching geo-fencing zones:', error);
        throw error;
    }
};

export const createZone = async (zoneData: Omit<GeoFencingZone, 'id'>) => {
    try {
        const response = await fetch(`${API_BASE_URL}/geofencing-zones`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(zoneData),
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Failed to create geo-fencing zone');
        }
        return data;
    } catch (error) {
        console.error('Error creating geo-fencing zone:', error);
        throw error;
    }
};

export const deleteZone = async (zoneId: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/geofencing-zones/${zoneId}`, {
            method: 'DELETE',
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete geo-fencing zone');
        }
        return { message: 'Zone deleted successfully' };
    } catch (error) {
        console.error('Error deleting geo-fencing zone:', error);
        throw error;
    }
};

export const updateZone = async (zoneId: string, zoneData: Omit<GeoFencingZone, 'id'>) => {
    try {
        const response = await fetch(`${API_BASE_URL}/geofencing-zones/${zoneId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(zoneData),
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Failed to update geo-fencing zone');
        }
        return data;
    } catch (error) {
        console.error('Error updating geo-fencing zone:', error);
        throw error;
    }
};

export const fetchTotalTourists = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/tourists/total`);
        if (!response.ok) {
            throw new Error('Failed to fetch total tourists');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching total tourists:', error);
        throw error;
    }
};

export const fetchActiveTourists = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/tourists/active`);
        if (!response.ok) {
            throw new Error('Failed to fetch active tourists');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching active tourists:', error);
        throw error;
    }
};

export const fetchTotalAlerts = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/alerts/total`);
        if (!response.ok) {
            throw new Error('Failed to fetch total alerts');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching total alerts:', error);
        throw error;
    }
};

export const fetchRecentAlerts = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/alerts/recent`);
        if (!response.ok) {
            throw new Error('Failed to fetch recent alerts');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching recent alerts:', error);
        throw error;
    }
};

export const fetchZoneActivity = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/zones/activity`);
        if (!response.ok) {
            throw new Error('Failed to fetch zone activity');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching zone activity:', error);
        throw error;
    }
};

export const fetchAlertStatusDistribution = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/alerts/status-distribution`);
        if (!response.ok) {
            throw new Error('Failed to fetch alert status distribution');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching alert status distribution:', error);
        throw error;
    }
};

export const fetchTouristStatusDistribution = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/tourists/status-distribution`);
        if (!response.ok) {
            throw new Error('Failed to fetch tourist status distribution');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching tourist status distribution:', error);
        throw error;
    }
};

export const fetchHistoricalAlerts = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/alerts/historical`);
        if (!response.ok) {
            throw new Error('Failed to fetch historical alerts');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching historical alerts:', error);
        throw error;
    }
};
