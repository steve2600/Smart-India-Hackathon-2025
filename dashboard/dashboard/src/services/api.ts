const API_BASE_URL = 'http://localhost:3002/api'; // Replace with your backend URL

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
