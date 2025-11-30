// Debug script to test mobile connectivity
// Run this in your mobile app's console to debug API issues

console.log('=== MOBILE DEBUG SCRIPT ===');

// Test 1: Check if Capacitor is working
console.log('Capacitor.isNativePlatform():', Capacitor.isNativePlatform());

// Test 2: Check API URL
const API_URL = import.meta.env.VITE_API_URL || 'http://10.148.217.83:8080/api/v1';
console.log('API_URL:', API_URL);

// Test 3: Test basic connectivity
async function testConnectivity() {
    try {
        console.log('Testing connectivity to:', API_URL);
        const response = await CapacitorHttp.get({
            url: API_URL + '/users/current-user',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        console.log('Connectivity test response:', response);
    } catch (error) {
        console.error('Connectivity test failed:', error);
    }
}

// Test 4: Test with token
async function testWithToken() {
    try {
        // Get token from storage
        const { value: token } = await Preferences.get({ key: 'accessToken' });
        console.log('Token from storage:', token ? 'Found' : 'Not found');
        
        if (token) {
            const response = await CapacitorHttp.get({
                url: API_URL + '/notes?page=1&limit=10',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            console.log('Notes API test response:', response);
        }
    } catch (error) {
        console.error('Token test failed:', error);
    }
}

// Run tests
testConnectivity();
testWithToken();

console.log('=== END DEBUG SCRIPT ===');

