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
















