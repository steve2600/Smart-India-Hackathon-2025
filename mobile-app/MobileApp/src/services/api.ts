const API_BASE_URL = 'http://10.218.19.57:3002/api'; // Replace with your backend URL

export const registerTourist = async (name: string, passportAadhaar: string, emergencyContact: string, tripItinerary: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, passport_aadhaar: passportAadhaar, emergency_contact: emergencyContact, trip_itinerary: tripItinerary }),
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

export const updateLocation = async (touristId: string, latitude: number, longitude: number): Promise<{ notification?: string }> => {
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
        return { notification: data.notification }; // Return notification if present
    } catch (error) {
        console.error('Error updating location:', error);
        // We don't re-throw the error here because location updates are background tasks
        // and we don't want to show an error to the user for every failed update.
        return {}; // Return empty object on error
    }
};
