const API_BASE_URL = 'http://10.37.140.57:3002/api'; // Backend IP address

export const registerTourist = async (name: string, passportAadhaar: string, emergencyContact: string, tripItinerary: string, trip_start_date: number, trip_end_date: number, latitude?: number, longitude?: number) => {
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, passport_aadhaar: passportAadhaar, emergency_contact: emergencyContact, trip_itinerary: tripItinerary, trip_start_date, trip_end_date, ...(latitude !== undefined && longitude !== undefined && { latitude, longitude }) }),
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Registration failed');
        }
        return data;
    } catch (error) {
        console.error('Error registering tourist:', error);
        throw error;
    }
};

export const sendPanicAlert = async (touristId: string, latitude: number, longitude: number) => {
    try {
        const response = await fetch(`${API_BASE_URL}/panic`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ touristId, latitude, longitude }),
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Panic alert failed');
        }
        return data;
    } catch (error) {
        console.error('Error sending panic alert:', error);
        throw error;
    }
};

export const updateLocation = async (touristId: string, latitude: number, longitude: number): Promise<{ notification?: string; newStatus?: string; safetyScore?: number }> => {
    try {
        const response = await fetch(`${API_BASE_URL}/location`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ touristId, latitude, longitude }),
        });
        const data = await response.json(); // Always parse response to check for notification
        if (!response.ok) {
            throw new Error(data.error || 'Location update failed');
        }
        return { notification: data.notification, newStatus: data.newStatus, safetyScore: data.safetyScore }; // Return notification, newStatus, and safetyScore
    } catch (error) {
        console.error('Error updating location:', error);
        // We don't re-throw the error here because location updates are background tasks
        // and we don't want to show an error to the user for every failed update.
        return {}; // Return empty object on error
    }
};

export const getTourist = async (touristId: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/tourists/${touristId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch tourist data');
        }
        return response.json();
    } catch (error) {
        console.error('Error fetching tourist data:', error);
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

export const getLLMResponse = async (message: string) => {
    const GROQ_API_KEY = ''; // IMPORTANT: Add your Groq API key here.

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [{ role: 'user', content: message }],
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || 'Failed to get LLM response');
        }

        return data.choices[0].message.content;
    } catch (error) {
        console.error('Error getting LLM response:', error);
        throw error;
    }
};
